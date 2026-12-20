import type { Request, Response } from "express";
import { authService } from "./auth.service";
import { USER_ROLE } from "../../types";

const signup = async(req : Request, res : Response)=>{
    try {
        const {name, email, password, role} = req.body;
        if(!name || name.trim().length===0){
            res.status(400).json({
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "name", 
                    "message": "Name is required" 
                }]
            });
        };

        if(!email || !email.includes('@') || !email.includes('.')){
            res.status(400).json({
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "email", 
                    "message": "Valid Email is required" 
                }]
            });
        };

        if(!password || password.trim().length===0){
            res.status(400).json({
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "password", 
                    "message": "Password is required" 
                }]
            });
        };

        if(!password || password.trim().length===0){
            res.status(400).json({
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "password", 
                    "message": "Password is required" 
                }]
            });
        };

        if(role && (role!=USER_ROLE.attendee && role!=USER_ROLE.organizer)){
            res.status(400).json({
                success : false,
                message : "Validation Failure",
                errors : [{ 
                    "field": "role", 
                    "message": "Only attendee OR organizer Role is accepted" 
                }]
            });
        };

        const result = await authService.signupUser(req.body);

        res.status(201).json({
            success : true,
            message : "User registered successfully",
            data : result.rows[0],
        });
        
    } catch (error : any) {
        res.status(500).json({
            success : false,
            message : error?.message,
            data : error,
        });
    }
};

const login = async(req : Request, res : Response)=>{
    try {
        
    } catch (error : any) {
        res.status(500).json({
            success : false,
            message : error?.message,
            data : error,
        });
    }
};

export const authController = {
    signup,
    login,
};