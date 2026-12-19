import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
    {
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        severity: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
            required: true
        },

        status: {
            type: String,
            enum: ["OPEN", "RESOLVED"],
            default: "OPEN"
        },

        description: {
            type: String,
            required: true,
            maxlength: 500
        },

        impactedServices: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Service"
            }
        ],

        startedAt: {
            type: Date,
            default: Date.now
        },

        endedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

incidentSchema.index(
    { serviceId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "OPEN"
        }
    }
);

incidentSchema.index({
    serviceId: 1,
    startedAt: -1
});


export default mongoose.model(
    "Incident",
    incidentSchema
);