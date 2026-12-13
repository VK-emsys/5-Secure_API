import {
    Request,
    Response,
    NextFunction
} from "express";

import {
    uploadScheduleSchema,
    getScheduleQuerySchema
} from "../../validators/schedule.validator";

import {
    uploadSchedule,
    getLatestSchedule
} from "./schedule.service";


export async function uploadScheduleController(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const validation = uploadScheduleSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheduling data",
                errors: validation.error.issues
            });
        }

        if (!req.auth) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const result = await uploadSchedule(
            validation.data,
            req.auth.companyId
        );

        return res.status(201).json({
            success: true,
            message: "Schedule uploaded successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
}


export async function getScheduleController(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const paramsEntityId = req.params.entityId;

        if (typeof paramsEntityId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid entity ID"
            });
        }

        const queryValidation =
            getScheduleQuerySchema.safeParse(req.query);

        if (!queryValidation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid request parameters",
                errors: queryValidation.error.issues
            });
        }

        const result = await getLatestSchedule(
            paramsEntityId,
            queryValidation.data.scheduleDate
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "No schedule found for this entity and date"
            });
        }

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
}