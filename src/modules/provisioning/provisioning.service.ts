import { randomBytes } from "crypto";
import argon2 from "argon2";

import {
    AccessDirection,
    Prisma
} from "@prisma/client";

import { prisma } from "../../config/database";

// Create a company
export async function createCompany(name: string) {

    const cleanName = name.trim();

    if (!cleanName) {
        throw new Error("Company name is required");
    }

    return prisma.company.create({
        data: {
            name: cleanName
        }
    });
}


// Create an entity
export async function createEntity(
    entityCode: string,
    name: string,
    ownerCompanyId: string
) {

    const cleanCode = entityCode.trim();
    const cleanName = name.trim();

    if (!cleanCode || !cleanName) {
        throw new Error("Entity code and name are required");
    }

    return prisma.entity.create({
        data: {
            entityCode: cleanCode,
            name: cleanName,
            ownerCompanyId
        }
    });
}


// Assign entity access and generate credentials
export async function grantEntityAccess(
    companyId: string,
    entityId: string,
    direction: AccessDirection
) {

    // Verify company
    const company = await prisma.company.findUnique({
        where: {
            id: companyId
        }
    });

    if (!company) {
        throw new Error("Company not found");
    }

    // Verify entity
    const entity = await prisma.entity.findUnique({
        where: {
            id: entityId
        }
    });

    if (!entity) {
        throw new Error("Entity not found");
    }

    // Generate credentials
    const username =
        `api_${randomBytes(16).toString("hex")}`;

    const password =
        randomBytes(32).toString("base64url");

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1
    });

    // Create access and credential atomically
    const access = await prisma.$transaction(async (tx) => {

        const entityAccess = await tx.entityAccess.create({
            data: {
                companyId,
                entityId,
                direction
            }
        });

        await tx.apiCredential.create({
            data: {
                accessId: entityAccess.id,
                username,
                passwordHash
            }
        });

        return entityAccess;
    });

    // Password is returned only once
    return {
        accessId: access.id,
        companyId,
        entityCode: entity.entityCode,
        direction,
        username,
        password
    };
}