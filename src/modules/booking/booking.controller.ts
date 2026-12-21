import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";

const bookEventTicket = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {event_id,tickets_booked} = req.body;
        const result = await bookingService.bookEventTikcetIntoDB(req.body);
        if(result.rowCount===0){
            return sendResponse(res,{
                statusCode : 404,
                success : false,
                message : "event not found",
            });
        };
        if(result.rows[0].organizer_id === req.user.id){
            return sendResponse(res,{
                statusCode : 403,
                success : false,
                message : "organizers cannot book their own events",
            });
        };
        if(result.rows[0].date < Date.now()){
            return sendResponse(res,{
                statusCode : 400,
                success : false,
                message : "event date has already past",
            });
        };
        if(result.rows[0].available_seats < tickets_booked){
            return sendResponse(res,{
                statusCode : 400,
                success : false,
                message : "Sold Out / Insufficient seats",
            });
        };

        const total_price = result.rows[0].price * tickets_booked;

        

    } catch (error) {
        next(error);
    }
};

const getUserBooking = async(req : Request, res : Response, next : NextFunction)=>{

};

const cancelBooking = async(req : Request, res : Response, next : NextFunction)=>{

};

export const bookingController = {
    bookEventTicket,
    getUserBooking,
    cancelBooking,
}