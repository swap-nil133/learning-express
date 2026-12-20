import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config/env";
import { pool } from "../config/db";

export const auth =(...roles : any)=>{
    return async(req : Request, res : Response, next : NextFunction)=>{
        let token : string = "";
        const headers_part = (req.headers.authorization as string).trim().split(/\s+/);
        if(headers_part.length === 1){
            token =  headers_part[0] as string;
        }
        if(headers_part.length===2 && headers_part[0]?.toLowerCase()==="bearer"){
            token =  headers_part[1] as string;
        }

        if(!token){
            return res.status(401).json({
                success : false,
                message : "Token missing!!!",
            });
        }

        const decode = jwt.verify(token,config.jwt_access_secret) as JwtPayload;

        const user = await pool.query(`
            SELECT * FROM users WHERE id=$1
        `,[decode.id]);

        if(user.rowCount === 0){
            return res.status(404).json({
                success : false,
                message : "User Not Found!!!",
            });
        }

        if(roles.length>0 && !roles.includes(user.rows[0].role)){
            return res.status(403).json({
                success : false,
                message : "Unauthorized Access!!!",
            });
        }

        req.user = decode;
        next();
    };
};