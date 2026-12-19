import mongoose from "mongoose";

const dependencySchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        sourceService: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        targetService: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        }
    },
    {
        timestamps: true
    }
);

dependencySchema.index(
    {
        ownerId: 1,
        sourceService: 1,
        targetService: 1
    },
    {
        unique: true
    }
);

dependencySchema.index({
    ownerId: 1,
    targetService: 1
});

export default mongoose.model(
    "Dependency",
    dependencySchema
);