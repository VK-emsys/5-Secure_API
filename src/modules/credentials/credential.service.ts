import argon2 from "argon2";
import { randomBytes } from "crypto";

import { prisma } from "../../config/database";

export async function createCredential(accessId: string) {

    const access = await prisma.entityAccess.findUnique({
        where: {
            id: accessId
        },
        include: {
            credential: true
        }
    });

    if (!access) {
        throw new Error("Entity access not found");
    }

    if (!access.isActive) {
        throw new Error("Entity access is inactive");
    }

    if (access.credential) {
        throw new Error("Credential already exists");
    }

    const username =
        `api_${randomBytes(12).toString("hex")}`;

    const password =
        randomBytes(32).toString("base64url");

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1
    });

    const credential = await prisma.apiCredential.create({
        data: {
            accessId,
            username,
            passwordHash
        }
    });

    return {
        credentialId: credential.id,
        username,
        password
    };
}