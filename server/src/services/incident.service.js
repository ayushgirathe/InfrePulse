import Incident from "../models/Incident.js";
import Dependency from "../models/Dependency.js";
import Service from "../models/Service.js";
import { calculateImpact } from "./graph.service.js";

export const determineSeverity = (impactCount) => {
    if (impactCount >= 5) return "CRITICAL";
    if (impactCount >= 3) return "HIGH";
    if (impactCount >= 1) return "MEDIUM";

    return "LOW";
};

export const handleIncident = async (
    service,
    healthResult
) => {
    if (healthResult.status === "DOWN") {

        const existingIncident = await Incident.findOne({
            serviceId: service._id,
            status: "OPEN"
        });

        if (existingIncident) {
            return existingIncident;
        }

        const [services, dependencies] = await Promise.all([
            Service.find({
                ownerId: service.ownerId
            }).select("_id").lean(),

            Dependency.find({
                ownerId: service.ownerId
            }).lean()
        ]);

        const validIds = new Set(
            services.map(item => item._id.toString())
        );

        const validDependencies = dependencies.filter(
            dependency =>
                validIds.has(
                    dependency.sourceService.toString()
                ) &&
                validIds.has(
                    dependency.targetService.toString()
                )
        );

        const impacts = calculateImpact(
            service._id,
            validDependencies
        );

        const impactedServices = impacts.map(
            impact => impact.serviceId
        );

        const severity = determineSeverity(
            impactedServices.length
        );

        try {
            return await Incident.create({
                serviceId: service._id,
                severity,
                status: "OPEN",

                description: (
                    healthResult.errorMessage ||
                    `${service.name} is unavailable`
                ).slice(0, 500),

                impactedServices,
                startedAt: new Date()
            });
        } catch (error) {
            if (error.code === 11000) {
                return Incident.findOne({
                    serviceId: service._id,
                    status: "OPEN"
                });
            }

            throw error;
        }
    }

    if (
        healthResult.status === "UP" ||
        healthResult.status === "DEGRADED"
    ) {
        return Incident.findOneAndUpdate(
            {
                serviceId: service._id,
                status: "OPEN"
            },
            {
                $set: {
                    status: "RESOLVED",
                    endedAt: new Date()
                }
            },
            {
                new: true
            }
        );
    }

    return null;
};