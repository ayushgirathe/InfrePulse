import { z } from "zod";

const objectId = z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid service ID"
);

export const createDependencySchema = z.object({
    sourceService: objectId,
    targetService: objectId
}).strict().refine(
    data =>
        data.sourceService.toLowerCase() !==
        data.targetService.toLowerCase(),
    {
        message: "A service cannot depend on itself",
        path: ["targetService"]
    }
);