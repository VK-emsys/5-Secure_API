import { AccessDirection } from "@prisma/client";

declare global {
    namespace Express {
        interface Request {
            auth?: {
                credentialId: string;
                companyId: string;
                entityId: string;
                direction: AccessDirection;
            };
        }
    }
}

export {};