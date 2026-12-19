import Dependency from "../models/Dependency.js";
import Service from "../models/Service.js";
import AppError from "../utils/AppError.js";

export const createDependency = async (req, res, next) => {
    try {
        const { sourceService, targetService } = req.body;

        const ownerId = req.user._id;

        const services = await Service.find({
            _id: {
                $in: [sourceService, targetService]
            },
            ownerId
        });

        if (services.length !== 2) {
            throw new AppError(
                "One or both services were not found",
                404
            );
        }

        const dependency = await Dependency.create({
            ownerId,
            sourceService,
            targetService
        });

        res.status(201).json({
            success: true,
            message: "Dependency created successfully",
            data: dependency
        });

    } catch (error) {
        next(error);
    }
};

export const getDependencies = async (req, res, next) => {
    try {
        const dependencies = await Dependency.find({
            ownerId: req.user._id
        })
        .populate("sourceService", "name status")
        .populate("targetService", "name status")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: dependencies.length,
            data: dependencies
        });

    } catch (error) {
        next(error);
    }
};

export const deleteDependency = async (req, res, next) => {
    try {
        const dependency = await Dependency.findOneAndDelete({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!dependency) {
            throw new AppError(
                "Dependency not found",
                404
            );
        }

        res.status(200).json({
            success: true,
            message: "Dependency deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};