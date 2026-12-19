import mongoose from "mongoose";

const healthCheckSchema = new mongoose.Schema(
    {
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        status: {
            type: String,
            enum: ["UP", "DOWN", "DEGRADED"],
            required: true
        },

        responseTime: {
            type: Number,
            min: 0,
            default: null
        },

        statusCode: {
            type: Number,
            default: null
        },

        errorMessage: {
            type: String,
            maxlength: 500,
            default: null
        },

        checkedAt: {
            type: Date,
            default: Date.now
        }
    }
);

healthCheckSchema.index({
    serviceId: 1,
    checkedAt: -1
});

export default mongoose.model(
    "HealthCheck",
    healthCheckSchema
);