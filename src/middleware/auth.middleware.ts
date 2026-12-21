import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config/env";
import { pool } from "../config/db";
import { sendResponse } from "../utils/sendResponse";
import { USER_ROLE } from "../types";
import { AppError } from "../utils/appError";

export const auth =(...roles : any)=>{
    return async(req : Request, res : Response, next : NextFunction)=>{
        if(!req.headers.authorization){
            return sendResponse(res,{
                statusCode : 401,
                success : false,
                message : "missing/invalid token",
            });
        }
        let token : string = "";
        const headers_part = (req.headers.authorization as string).trim().split(/\s+/);
        if(headers_part.length === 1){
            token =  headers_part[0] as string;
        }
        if(headers_part.length===2 && headers_part[0]?.toLowerCase()==="bearer"){
            token =  headers_part[1] as string;
        }

        if(!token){
            return sendResponse(res,{
                statusCode : 401,
                success : false,
                message : "missing/invalid token",
            });
        }

        try {
            const decode = jwt.verify(token,config.jwt_access_secret) as JwtPayload;

        const user = await pool.query(`
            SELECT * FROM users WHERE id=$1
        `,[decode.id]);

        if(user.rowCount === 0){
            return sendResponse(res,{
                statusCode : 401,
                success : false,
                message : "Missing, expired, or invalid JWT token.",
            });
        }

        if(roles.length>0 && !roles.includes(user.rows[0].role)){
            return sendResponse(res,{
                statusCode : 403,
                success : false,
                message : roles.includes(USER_ROLE.organizer)? "caller is not an organizer" : "Unauthorized Access!!!"
            });
        }

        req.user = decode;
        next();
        } catch (error) {
            // next(error)
            throw new AppError(401,"expired or invalid JWT token")
        }
    };
};