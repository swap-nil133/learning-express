import { pool } from "../../config/db";

const bookEventTikcetIntoDB = async(payLoad : any)=>{
    const {event_id,tickets_booked} = payLoad;
    const result = await pool.query(`
        SELECT * FROM events WHERE id=$1
    `,[event_id]);
    return result;
};

const getUserBookingFromDB = async(payLoad : any)=>{

};

const cancelBookingFromDB = async(payLoad : any)=>{

};

export const bookingService = {
    bookEventTikcetIntoDB,
    getUserBookingFromDB,
    cancelBookingFromDB,
}