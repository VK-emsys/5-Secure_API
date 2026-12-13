import { z } from "zod";

export const uploadScheduleSchema = z.object({
    entityId: z.string()
        .trim()
        .min(1)
        .max(100),

    scheduleDate: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
        .refine((date) => {
            const parsed = new Date(`${date}T00:00:00.000Z`);

            return (
                !Number.isNaN(parsed.getTime()) &&
                parsed.toISOString().slice(0, 10) === date
            );
        }, "Invalid calendar date"),

    timeInterval: z.number()
        .int()
        .positive()
        .max(1440)
        .refine(
            (interval) => 1440 % interval === 0,
            "Time interval must divide 1440 minutes exactly"
        ),

    blocks: z.array(
        z.number().finite()
    ).min(1).max(288)
}).strict().superRefine((data, ctx) => {

    const expectedBlocks = 1440 / data.timeInterval;

    if (data.blocks.length !== expectedBlocks) {
        ctx.addIssue({
            code: "custom",
            path: ["blocks"],
            message: `Expected ${expectedBlocks} blocks for ${data.timeInterval}-minute interval, received ${data.blocks.length}`
        });
    }

});

export const getScheduleQuerySchema = z.object({
    scheduleDate: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((date) => {
            const parsed = new Date(`${date}T00:00:00.000Z`);

            return (
                !Number.isNaN(parsed.getTime()) &&
                parsed.toISOString().slice(0, 10) === date
            );
        }, "Invalid calendar date")
}).strict();

export type UploadScheduleInput = z.infer<
    typeof uploadScheduleSchema
>;