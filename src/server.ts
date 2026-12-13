import "dotenv/config";
import app from "./app";
import { prisma } from "./config/database";

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {

        // Verify database connection
        await prisma.$connect();

        console.log("Database connected successfully");

        app.listen(PORT, () => {
            console.log(
                `Secure Data Exchange API running on port ${PORT}`
            );
        });

    } catch (error) {

        console.error("Server startup failed:", error);

        await prisma.$disconnect();

        process.exit(1);
    }
}

startServer();