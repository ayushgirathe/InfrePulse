import Service from "../models/Service.js";
import Dependency from "../models/Dependency.js";
import HealthCheck from "../models/HealthCheck.js";
import Incident from "../models/Incident.js";
import AppError from "../utils/AppError.js";

// CREATE SERVICE
export const createService = async (req, res, next) => {
    try {
        const service = await Service.create({
            ...req.body,
            ownerId: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Service registered successfully",
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// GET ALL SERVICES
export const getServices = async (req, res, next) => {
    try {
        const services = await Service.find({
            ownerId: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: services.length,
            data: services
        });

    } catch (error) {
        next(error);
    }
};

// GET SINGLE SERVICE
export const getServiceById = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!service) {
            throw new AppError("Service not found", 404);
        }

        res.status(200).json({
            success: true,
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE SERVICE
export const updateService = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!service) {
            throw new AppError("Service not found", 404);
        }

        if (
            req.body.endpoint &&
            req.body.endpoint !== service.endpoint
        ) {
            service.status = "UNKNOWN";
            service.lastCheckedAt = null;
        }

        Object.assign(service, req.body);

        await service.save();

        res.status(200).json({
            success: true,
            message: "Service updated successfully",
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// DELETE SERVICE
export const deleteService = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!service) {
            throw new AppError("Service not found", 404);
        }


        await Dependency.deleteMany({
            ownerId: req.user._id,
            $or: [
                { sourceService: service._id },
                { targetService: service._id }
            ]
        });

        await HealthCheck.deleteMany({
            serviceId: service._id
        });

        await Incident.deleteMany({
            serviceId: service._id
        });

        await Incident.updateMany(
            { impactedServices: service._id },
            { $pull: { impactedServices: service._id } }
        );

        await service.deleteOne();

        res.status(200).json({
            success: true,
            message: "Service deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};