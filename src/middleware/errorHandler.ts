import {
    Request,
    Response,
    NextFunction
} from "express";

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) {

    console.error("API Error:", error);

    if (res.headersSent) {
        return;
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}