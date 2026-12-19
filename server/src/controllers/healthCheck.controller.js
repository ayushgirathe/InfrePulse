import Service from "../models/Service.js";
import HealthCheck from "../models/HealthCheck.js";
import AppError from "../utils/AppError.js";

export const getHealthHistory = async (
    req, res, next
) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!service) {
            throw new AppError("Service not found", 404);
        }

        const history = await HealthCheck.find({
            serviceId: service._id
        })
        .sort({ checkedAt: -1 })
        .limit(100)
        .lean();

        res.status(200).json({
            success: true,
            count: history.length,
            data: history
        });

    } catch (error) {
        next(error);
    }
};

export const getServiceStats = async (
    req, res, next
) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            ownerId: req.user._id
        });

        if (!service) {
            throw new AppError("Service not found", 404);
        }

        const since = new Date(
            Date.now() - 24 * 60 * 60 * 1000
        );

        const checks = await HealthCheck.find({
            serviceId: service._id,
            checkedAt: { $gte: since }
        }).lean();

        const totalChecks = checks.length;

        const successfulChecks = checks.filter(
            check =>
                check.status === "UP" ||
                check.status === "DEGRADED"
        ).length;

        const downChecks = checks.filter(
            check => check.status === "DOWN"
        ).length;

        const degradedChecks = checks.filter(
            check => check.status === "DEGRADED"
        ).length;

        const latencyChecks = checks.filter(
            check =>
                check.status !== "DOWN" &&
                typeof check.responseTime === "number"
        );

        const averageResponseTime = latencyChecks.length
            ? Math.round(
                latencyChecks.reduce(
                    (sum, check) =>
                        sum + check.responseTime,
                    0
                ) / latencyChecks.length
            )
            : null;

        const uptime = totalChecks
            ? Number(
                (
                    successfulChecks / totalChecks * 100
                ).toFixed(2)
            )
            : null;

        res.status(200).json({
            success: true,
            data: {
                period: "24h",
                totalChecks,
                successfulChecks,
                downChecks,
                degradedChecks,
                uptime,
                averageResponseTime
            }
        });

    } catch (error) {
        next(error);
    }
};