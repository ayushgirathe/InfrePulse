import Service from "../models/Service.js";
import HealthCheck from "../models/HealthCheck.js";

import {
    safeHttpRequest
} from "../utils/safeHttpRequest.js";

import {
    handleIncident
} from "./incident.service.js";

const activeChecks = new Set();

export const classifyHealth = (
    statusCode,
    responseTime,
    threshold
) => {
    if (statusCode < 200 || statusCode >= 300) {
        return "DOWN";
    }

    if (responseTime > threshold) {
        return "DEGRADED";
    }

    return "UP";
};

export const checkService = async (service) => {
    const serviceId = service._id.toString();

    if (activeChecks.has(serviceId)) {
        return null;
    }

    activeChecks.add(serviceId);

    try {
        let result;

        try {
            const response = await safeHttpRequest(
                service.endpoint,
                10000
            );

            const status = classifyHealth(
                response.statusCode,
                response.responseTime,
                service.responseTimeThreshold
            );

            result = {
                status,
                responseTime: response.responseTime,
                statusCode: response.statusCode,

                errorMessage: status === "DOWN"
                    ? `HTTP ${response.statusCode}`
                    : null
            };

        } catch (error) {
            result = {
                status: "DOWN",
                responseTime: null,
                statusCode: null,
                errorMessage: error.message.slice(0, 500)
            };
        }

        const checkedAt = new Date();

        const updatedService =
            await Service.findOneAndUpdate(
                {
                    _id: service._id,
                    ownerId: service.ownerId,
                    endpoint: service.endpoint,
                    responseTimeThreshold:
                        service.responseTimeThreshold,
                    isMonitoring: true
                },
                {
                    $set: {
                        status: result.status,
                        lastCheckedAt: checkedAt
                    }
                },
                {
                    new: true
                }
            );

        if (!updatedService) {
            return null;
        }

        const healthCheck = await HealthCheck.create({
            serviceId: service._id,
            ...result,
            checkedAt
        });

        await handleIncident(
            updatedService,
            result
        );

        console.log(
            `[Monitor] ${service.name}: ${result.status}` +
            ` (${result.responseTime ?? "N/A"} ms)`
        );

        return healthCheck;

    } finally {
        activeChecks.delete(serviceId);
    }
};

export const runMonitoringCycle = async () => {
    const services = await Service.find({
        isMonitoring: true
    }).lean();

    const now = Date.now();

    const dueServices = services.filter(service => {
        if (!service.lastCheckedAt) {
            return true;
        }

        const elapsed =
            now - new Date(service.lastCheckedAt).getTime();

        return elapsed >= service.checkInterval * 1000;
    });

    const batchSize = 5;

    for (
        let i = 0;
        i < dueServices.length;
        i += batchSize
    ) {
        const batch = dueServices.slice(
            i,
            i + batchSize
        );

        const results = await Promise.allSettled(
            batch.map(service => checkService(service))
        );

        for (const result of results) {
            if (result.status === "rejected") {
                console.error(
                    "Monitoring error:",
                    result.reason.message
                );
            }
        }
    }
};