import "dotenv/config";

import { prisma } from "../config/database";

import {
    createCompany,
    createEntity,
    grantEntityAccess
} from "../modules/provisioning/provisioning.service";

import { AccessDirection } from "@prisma/client";


async function main() {

    // Create companies
    const companyA = await createCompany("Company A");
    const companyB = await createCompany("Company B");
    const companyC = await createCompany("Company C");

    console.log("Companies created");


    // Create entity
    const entity = await createEntity(
        "ENT-10001",
        "Plant 1",
        companyA.id
    );

    console.log("Entity created:", entity.entityCode);


    // Company A: Provider
    const providerA = await grantEntityAccess(
        companyA.id,
        entity.id,
        AccessDirection.PROVIDE
    );


    // Company B: Provider
    const providerB = await grantEntityAccess(
        companyB.id,
        entity.id,
        AccessDirection.PROVIDE
    );


    // Company C: Consumer
    const consumerC = await grantEntityAccess(
        companyC.id,
        entity.id,
        AccessDirection.RECEIVE
    );


    console.log("\nPROVIDER A CREDENTIALS");
    console.log(providerA);


    console.log("\nPROVIDER B CREDENTIALS");
    console.log(providerB);


    console.log("\nCONSUMER C CREDENTIALS");
    console.log(consumerC);

}


main()
    .catch((error) => {
        console.error("Provisioning failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });