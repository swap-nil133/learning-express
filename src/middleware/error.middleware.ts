import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";
import { sendResponse } from "../utils/sendResponse";

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction)=>{
    if (err instanceof AppError) {
        return sendResponse(res, {
            statusCode: err.statusCode,
            success: false,
            message: err.message
        });
    }

    return sendResponse(res, {
        statusCode: 500,
        success: false,
        message: "Internal Server Error"
    });
};