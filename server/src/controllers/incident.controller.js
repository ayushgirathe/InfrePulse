import Incident from "../models/Incident.js";
import Service from "../models/Service.js";
import AppError from "../utils/AppError.js";

export const getIncidents = async (
    req, res, next
) => {
    try {
        const services = await Service.find({
            ownerId: req.user._id
        }).select("_id");

        const serviceIds = services.map(
            service => service._id
        );

        const filter = {
            serviceId: { $in: serviceIds }
        };

        if (req.query.status !== undefined) {
            if (
                !["OPEN", "RESOLVED"].includes(
                    req.query.status
                )
            ) {
                throw new AppError(
                    "Invalid incident status",
                    400
                );
            }

            filter.status = req.query.status;
        }

        const incidents = await Incident.find(filter)
            .populate("serviceId", "name status")
            .populate("impactedServices", "name status")
            .sort({ startedAt: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            count: incidents.length,
            data: incidents
        });

    } catch (error) {
        next(error);
    }
};

export const getIncidentById = async (
    req, res, next
) => {
    try {
        const services = await Service.find({
            ownerId: req.user._id
        }).select("_id");

        const serviceIds = services.map(
            service => service._id
        );

        const incident = await Incident.findOne({
            _id: req.params.id,
            serviceId: { $in: serviceIds }
        })
        .populate("serviceId", "name status")
        .populate("impactedServices", "name status");

        if (!incident) {
            throw new AppError("Incident not found", 404);
        }

        res.status(200).json({
            success: true,
            data: incident
        });

    } catch (error) {
        next(error);
    }
};