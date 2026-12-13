import {
    Request,
    Response,
    NextFunction
} from "express";

import { AccessDirection } from "@prisma/client";
import { prisma } from "../config/database";

export function authorize(direction: AccessDirection) {

    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            if (!req.auth) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            if (req.auth.direction !== direction) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                });
            }

            const requestedEntityCode =
                direction === AccessDirection.PROVIDE
                    ? req.body?.entityId
                    : req.params.entityId;

            if (typeof requestedEntityCode !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid entity ID"
                });
            }

            const entity = await prisma.entity.findUnique({
                where: {
                    entityCode: requestedEntityCode
                },
                select: {
                    id: true
                }
            });

            if (
                !entity ||
                entity.id !== req.auth.entityId
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Entity access denied"
                });
            }

            next();

        } catch (error) {
            next(error);
        }
    };
}