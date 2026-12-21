import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";

const bookEventTicket = async(req : Request, res : Response, next : NextFunction)=>{
    try {
        const {tickets_booked} = req.body;
        const result = await bookingService.bookEventTikcetIntoDB(req);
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
                statusCode : 200,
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