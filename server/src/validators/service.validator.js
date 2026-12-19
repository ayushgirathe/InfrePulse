import { z } from "zod";

const endpointSchema = z.string()
    .trim()
    .max(2048)
    .url("Invalid endpoint URL")
    .refine(value => {
        try {
            const url = new URL(value);

            return (
                ["http:", "https:"].includes(url.protocol) &&
                !url.username &&
                !url.password &&
                !url.hash
            );
        } catch {
            return false;
        }
    }, "Endpoint must be a valid HTTP or HTTPS URL without credentials or fragments");

export const createServiceSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(100),

    description: z.string()
        .trim()
        .max(500)
        .optional(),

    endpoint: endpointSchema,

    checkInterval: z.number()
        .int()
        .min(30)
        .max(3600)
        .default(60),

    responseTimeThreshold: z.number()
        .int()
        .min(100)
        .max(30000)
        .default(2000),

    isMonitoring: z.boolean()
        .default(true)
}).strict();

export const updateServiceSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(100)
        .optional(),

    description: z.string()
        .trim()
        .max(500)
        .optional(),

    endpoint: endpointSchema.optional(),

    checkInterval: z.number()
        .int()
        .min(30)
        .max(3600)
        .optional(),

    responseTimeThreshold: z.number()
        .int()
        .min(100)
        .max(30000)
        .optional(),

    isMonitoring: z.boolean()
        .optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    "At least one field must be provided"
);