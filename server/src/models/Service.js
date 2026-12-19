import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        endpoint: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["UP", "DOWN", "DEGRADED", "UNKNOWN"],
            default: "UNKNOWN"
        },

        checkInterval: {
            type: Number,
            default: 60,
            min: 30,
            max: 3600
        },

        responseTimeThreshold: {
            type: Number,
            default: 2000,
            min: 100,
            max: 30000
        },

        lastCheckedAt: {
            type: Date,
            default: null
        },

        isMonitoring: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

serviceSchema.index(
    { ownerId: 1, name: 1 },
    { unique: true }
);

export default mongoose.model("Service", serviceSchema);