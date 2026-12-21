import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";

const createEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {title,description,category,date,location,total_seats,price} = req.body;
        if(!title || title.trim().length==0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "title", 
                    "message": "title is required" 
                }],
            });
        };
        if(!description || description.trim().length==0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "description", 
                    "message": "description is required" 
                }],
            });
        };
        if(!category || category.trim().length==0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "category", 
                    "message": "category is required" 
                }],
            });
        };
        if(date==null || date==undefined){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "date", 
                    "message": "date is required" 
                }],
            });
        };
        if(!location || location.trim().length==0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "location", 
                    "message": "location is required" 
                }],
            });
        };
        if(total_seats==null || total_seats<=0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "total_seats", 
                    "message": "total_seats must be greater than 0" 
                }],
            });
        };
        if(price==null || price<0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "price", 
                    "message": "price cant be negative" 
                }],
            });
        };
        

        const result = await eventService.createEventIntoDB(req);
        sendResponse(res,{
            statusCode : 201,
            success : true,
            message : "Event created successfully",
            data : result.rows[0],
        });
    } catch (error) {
        next(error);
    }
};

const getAllEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const result = await eventService.getAllEventFromDB();
        return sendResponse(res,{
            statusCode : 200,
            success : true,
            message : "Events retrieved successfully",
            data : result.rows[0],
        });
    } catch (error) {
        next(error);
    }
};

const getSingleEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {id} = req.params;
        const result = await eventService.getSingleEventFromDB(id);
        
    } catch (error) {
        next(error);
    }
};

const updateEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        
    } catch (error) {
        next(error);
    }
};

const deleteEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        
    } catch (error) {
        next(error);
    }
};

export const eventController = {
    createEvent,
    getAllEvent,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};