import { Prisma } from "@prisma/client";

import { prisma } from "../../config/database";
import { UploadScheduleInput } from "../../validators/schedule.validator";


export async function uploadSchedule(
    input: UploadScheduleInput,
    providerCompanyId: string
) {

    const scheduleDate = new Date(
        `${input.scheduleDate}T00:00:00.000Z`
    );

    // Retry concurrent revision conflicts
    for (let attempt = 1; attempt <= 3; attempt++) {

        try {

            return await prisma.$transaction(
                async (tx) => {

                    // Find the latest revision from this provider
                    const latestSchedule = await tx.schedule.findFirst({
                        where: {
                            entity: {
                                entityCode: input.entityId
                            },
                            providerCompanyId,
                            scheduleDate
                        },
                        orderBy: {
                            revision: "desc"
                        },
                        select: {
                            revision: true
                        }
                    });

                    const revision =
                        (latestSchedule?.revision ?? 0) + 1;

                    // Create schedule
                    const schedule = await tx.schedule.create({
                        data: {
                            entity: {
                                connect: {
                                    entityCode: input.entityId
                                }
                            },
                            providerCompany: {
                                connect: {
                                    id: providerCompanyId
                                }
                            },
                            scheduleDate,
                            intervalMinutes: input.timeInterval,
                            revision
                        }
                    });

                    // Insert all blocks
                    await tx.scheduleBlock.createMany({
                        data: input.blocks.map((value, index) => ({
                            scheduleId: schedule.id,
                            blockIndex: index + 1,
                            value: value
                        }))
                    });

                    return {
                        scheduleId: schedule.id,
                        entityId: input.entityId,
                        scheduleDate: input.scheduleDate,
                        timeInterval: input.timeInterval,
                        revision,
                        totalBlocks: input.blocks.length,
                        createdAt: schedule.createdAt
                    };

                },
                {
                    isolationLevel:
                        Prisma.TransactionIsolationLevel.Serializable
                }
            );

        } catch (error) {

            const isRetryable =
                error instanceof Prisma.PrismaClientKnownRequestError &&
                (
                    error.code === "P2034" ||
                    error.code === "P2002"
                );

            if (isRetryable && attempt < 3) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to create schedule after retries");
}


// Retrieve latest schedule across all providers
export async function getLatestSchedule(
    entityCode: string,
    scheduleDate: string
) {

    const date = new Date(
        `${scheduleDate}T00:00:00.000Z`
    );

    const schedule = await prisma.schedule.findFirst({
        where: {
            entity: {
                entityCode
            },
            scheduleDate: date
        },
        orderBy: [
            {
                createdAt: "desc"
            },
            {
                id: "desc"
            }
        ],
        include: {
            blocks: {
                orderBy: {
                    blockIndex: "asc"
                },
                select: {
                    blockIndex: true,
                    value: true
                }
            }
        }
    });

    if (!schedule) {
        return null;
    }

    return {
        entityId: entityCode,
        scheduleDate,
        timeInterval: schedule.intervalMinutes,
        revision: schedule.revision,
        providerCompanyId: schedule.providerCompanyId,
        totalBlocks: schedule.blocks.length,
        blocks: schedule.blocks.map((block) => block.value),
        createdAt: schedule.createdAt
    };
}