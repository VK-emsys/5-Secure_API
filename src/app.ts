import express from "express";
import helmet from "helmet";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";

import dataRoutes from "./routes/data.routes";

const app = express();

app.use(helmet());

app.use(cors({
    origin: [],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({
    limit: "100kb"
}));

app.use(express.urlencoded({
    extended: false,
    limit: "100kb"
}));

// Health check
app.get("/health", (_req, res) => {
    res.status(200).json({
        success: true,
        service: "Secure Data Exchange API",
        status: "UP"
    });
});

// Data exchange APIs
app.use("/api/v1/data", dataRoutes);

app.use(errorHandler);

export default app;