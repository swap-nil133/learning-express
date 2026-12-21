import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";

const bookEventTicket = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {tickets_booked} = req.body;
        const result = await bookingService.bookEventTikcetIntoDB(req);
        if(result.event?.rowCount===0){
            return sendResponse(res,{
                statusCode : 404,
                success : false,
                message : "event not found",
            });
        };
        if(result.event?.rows[0].organizer_id === req.user?.id){
            return sendResponse(res,{
                statusCode : 403,
                success : false,
                message : "organizers cannot book their own events",
            });
        };
        if(result.event?.rows[0].date < Date.now()){
            return sendResponse(res,{
                statusCode : 400,
                success : false,
                message : "event date has already past",
            });
        };
        if(result.event?.rows[0].available_seats < tickets_booked){
            return sendResponse(res,{
                statusCode : 400,
                success : false,
                message : "Sold Out / Insufficient seats",
            });
        };

        return sendResponse(res,{
                statusCode : 201,
                success : true,
                message : "Tickets booked successfully",
                data : result.booking?.rows[0],
            });

    } catch (error) {
        next(error);
    }
};

const getUserBooking = async(req : Request, res : Response, next : NextFunction)=>{
    const result = await bookingService.getUserBookingFromDB(req.user?.id);
    return sendResponse(res,{
                statusCode : 201,
                success : true,
                message : "Bookings retrieved successfully",
                data : result,
            });
};

const cancelBooking = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {id} = req.params;
        const booking_id = Number(id);
        const result = await bookingService.cancelBookingFromDB(booking_id, req.user?.id);

        return sendResponse(res,{
                    statusCode : 200,
                    success : true,
                    message : "Booking cancelled successfully",
                    data : result.rows[0],
                });
    } catch (error) {
        next(error)
    }


};

export const bookingController = {
    bookEventTicket,
    getUserBooking,
    cancelBooking,
}