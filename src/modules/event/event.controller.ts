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
        if(date==null || date==undefined || date < Date.now()){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "Validation failure",
            errors : [{ 
                    "field": "date", 
                    "message": "valid date is required" 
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
            data : result.rows,
        });
    } catch (error) {
        next(error);
    }
};

const getSingleEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {id} = req.params;
        const event_id = Number(id);
        if(!Number.isInteger(event_id) || event_id <=0){
            return sendResponse(res,{
                statusCode : 400,
                success : false,
                message : "invalid id",
            });
        };
        const result = await eventService.getSingleEventFromDB(event_id);
        if(result.event.rowCount===0){
            return sendResponse(res,{
                statusCode : 404,
                success : false,
                message : "event not found",
            });
        }
        const data = {
            "id": result.event.rows[0].id,
            "title": result.event.rows[0].title,
            "description": result.event.rows[0].description,
            "category": result.event.rows[0].category,
            "date": result.event.rows[0].date,
            "location": result.event.rows[0].location,
            "total_seats": result.event.rows[0].total_seats,
            "available_seats": result.event.rows[0].available_seats,
            "price": result.event.rows[0].price,
            "organizer_id": result.event.rows[0].organizer_id,
            "organizer" : result.organizer?.rows[0],
            "created_at": result.event.rows[0].created_at,
            "updated_at": result.event.rows[0].updated_at
        }
        sendResponse(res,{
            statusCode : 200,
            success : true,
            message : "Event retrieved successfully",
            data : data,
        });
    } catch (error) {
        next(error);
    }
};

const updateEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        if(Object.keys(req.body).length===0){
            return sendResponse(res,{
            statusCode : 400,
            success : false,
            message : "validation failure",
            "errors": [{  
                "message": "empty body" 
            }]
            });
        };

        const result = await eventService.updateEventIntoDB(req.body, Number(req.params.id), req.user?.id);

        return sendResponse(res,{
            statusCode : 200,
            success : true,
            message : "Event updated successfully",
            data : result.rows[0],
        });
        
    } catch (error) {
        next(error);
    }
};

const deleteEvent = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {id} = req.params;
        const event_id = Number(id);
        const result = await eventService.deleteEventFromDB(event_id, req.user?.id);
        sendResponse(res,{
            statusCode : 200,
            success : true,
            message : "Event deleted successfully",
            data : null,
        });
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