import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import { USER_ROLE } from "../../types";
import { sendResponse } from "../../utils/sendResponse";

const signup = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {name, email, password, role} = req.body;
        if(!name || name.trim().length===0){
            return sendResponse(res, {
                statusCode : 400,
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "name", 
                    "message": "Name is required" 
                }]
            });
        };

        if(!email || !email.includes('@') || !email.includes('.')){
            return sendResponse(res, {
                statusCode : 400,
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "email", 
                    "message": "Valid Email is required" 
                }]
            });
        };

        if(!password || password.trim().length===0){
            return sendResponse(res, {
                statusCode : 400,
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "password", 
                    "message": "Password is required" 
                }]
            });
        };


        if(role && (role!=USER_ROLE.attendee && role!=USER_ROLE.organizer)){
            return sendResponse(res, {
                statusCode : 400,
                 success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "role", 
                    "message": "Only attendee OR organizer Role is accepted" 
                }]
            });
        };

        const result = await authService.signupUser(req.body);
        
        return sendResponse(res, {
            statusCode : 201,
            success : true,
            message : "User registered successfully",
            data : result.rows[0],
        });    
    } catch (error : any) {
        next(error);
    }
};

const login = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {email, password} = req.body;
        if(!email || !email.includes('@') || !email.includes('.')){
            return sendResponse(res, {
                statusCode : 400,
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "email", 
                    "message": "Valid Email is required" 
                }]
            });
        };

        if(!password || password.trim().length===0){
            return sendResponse(res, {
                statusCode : 400,
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "password", 
                    "message": "Password is required" 
                }]
            });
        };

        const result = await authService.loginUser(req.body);
        return sendResponse(res, {
            statusCode : 200,
            success : true,
            message : "Login successful",
            data : result,
        }); 
    } catch (error : any) {
        next(error);
    }
};

export const authController = {
    signup,
    login,
};