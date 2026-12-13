import { Request, Response, NextFunction } from "express";
import argon2 from "argon2";

import { prisma } from "../config/database";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Basic ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const encodedCredentials = authHeader.slice(6);

        let decodedCredentials: string;

        try {
            decodedCredentials = Buffer
                .from(encodedCredentials, "base64")
                .toString("utf8");
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const separatorIndex = decodedCredentials.indexOf(":");

        if (separatorIndex <= 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const username = decodedCredentials.slice(0, separatorIndex);
        const password = decodedCredentials.slice(separatorIndex + 1);

        if (!password) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const credential = await prisma.apiCredential.findUnique({
            where: {
                username
            },
            include: {
                access: true
            }
        });

        if (!credential || !credential.isActive ||
            !credential.access.isActive) {

            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Check account lock
        if (
            credential.lockedUntil &&
            credential.lockedUntil > new Date()
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Verify password
        const isValid = await argon2.verify(
            credential.passwordHash,
            password
        );

        if (!isValid) {

            const updated = await prisma.apiCredential.update({
                where: {
                    id: credential.id
                },
                data: {
                    failedAttempts: {
                        increment: 1
                    }
                }
            });

            if (updated.failedAttempts >= MAX_FAILED_ATTEMPTS) {

                await prisma.apiCredential.update({
                    where: {
                        id: credential.id
                    },
                    data: {
                        lockedUntil: new Date(
                            Date.now() +
                            LOCK_DURATION_MINUTES * 60 * 1000
                        )
                    }
                });
            }

            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Successful authentication
        await prisma.apiCredential.update({
            where: {
                id: credential.id
            },
            data: {
                failedAttempts: 0,
                lockedUntil: null,
                lastUsedAt: new Date()
            }
        });

        // Attach authenticated identity
        req.auth = {
            credentialId: credential.id,
            companyId: credential.access.companyId,
            entityId: credential.access.entityId,
            direction: credential.access.direction
        };

        next();

    } catch (error) {

        next(error);

    }
}