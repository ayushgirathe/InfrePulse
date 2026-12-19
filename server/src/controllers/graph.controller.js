import Service from "../models/Service.js";
import Dependency from "../models/Dependency.js";
import AppError from "../utils/AppError.js";

import {
    calculateImpact
} from "../services/graph.service.js";

export const getGraph = async (req, res, next) => {
    try {
        const ownerId = req.user._id;

        const [services, dependencies] = await Promise.all([
            Service.find({ ownerId }).lean(),
            Dependency.find({ ownerId }).lean()
        ]);

        const validIds = new Set(
            services.map(service => service._id.toString())
        );

        const nodes = services.map(service => ({
            id: service._id.toString(),
            name: service.name,
            status: service.status,
            isMonitoring: service.isMonitoring
        }));

        const edges = dependencies
            .filter(dependency =>
                validIds.has(dependency.sourceService.toString()) &&
                validIds.has(dependency.targetService.toString())
            )
            .map(dependency => ({
                id: dependency._id.toString(),
                source: dependency.sourceService.toString(),
                target: dependency.targetService.toString()
            }));

        res.status(200).json({
            success: true,
            data: {
                nodes,
                edges
            }
        });

    } catch (error) {
        next(error);
    }
};

export const simulateFailure = async (req, res, next) => {
    try {
        const ownerId = req.user._id;

        const [services, dependencies] = await Promise.all([
            Service.find({ ownerId }).lean(),
            Dependency.find({ ownerId }).lean()
        ]);

        const serviceMap = new Map(
            services.map(service => [
                service._id.toString(),
                service
            ])
        );

        const failedService = serviceMap.get(
            req.params.id.toLowerCase()
        );

        if (!failedService) {
            throw new AppError("Service not found", 404);
        }

        const validDependencies = dependencies.filter(
            dependency =>
                serviceMap.has(
                    dependency.sourceService.toString()
                ) &&
                serviceMap.has(
                    dependency.targetService.toString()
                )
        );

        const impacts = calculateImpact(
            failedService._id,
            validDependencies
        );

        const impactedServices = impacts.map(impact => ({
            ...impact,
            name: serviceMap.get(impact.serviceId).name,
            currentStatus:
                serviceMap.get(impact.serviceId).status
        }));

        const directImpact = impactedServices.filter(
            service => service.impactType === "DIRECT"
        ).length;

        const indirectImpact = impactedServices.filter(
            service => service.impactType === "INDIRECT"
        ).length;

        const otherServices = services.length - 1;

        const blastRadius = otherServices > 0
            ? Number(
                (
                    impactedServices.length /
                    otherServices * 100
                ).toFixed(2)
            )
            : 0;

        res.status(200).json({
            success: true,
            data: {
                simulation: true,

                failedService: {
                    id: failedService._id,
                    name: failedService.name
                },

                totalServices: services.length,
                totalImpacted: impactedServices.length,
                directImpact,
                indirectImpact,
                blastRadius,
                impactedServices
            }
        });

    } catch (error) {
        next(error);
    }
};