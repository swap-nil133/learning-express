import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";

const bookEventTikcetIntoDB = async(payLoad : any)=>{
    const {event_id,tickets_booked} = payLoad.body;
    const result = await pool.query(`
        SELECT * FROM events WHERE id=$1
    `,[event_id]);
    if(result.rowCount===0){
        throw new AppError(404,"event not found");
    }
    if(result.rows[0].organizer_id === payLoad.user.id){
        throw new AppError(403,"organizers cannot book their own events");
    }
    if(result.rows[0].available_seats < tickets_booked){
        throw new AppError(400,"Sold Out / Insufficient seats");
    }
    if(result.rows[0].date < Date.now()){
        throw new AppError(400,"event date has already past");
    }

    const total_price = result.rows[0].price * tickets_booked;
    const available_seats = result.rows[0].available_seats - tickets_booked;
    await pool.query(`
        UPDATE events SET available_seats = $1, updated_at = NOW() WHERE id = $2    
    `,[available_seats,event_id]);

    const booking = await pool.query(`
        INSERT INTO bookings (event_id,attendee_id,tickets_booked,total_price) VALUES ($1,$2,$3,$4) RETURNING *    
    `,[event_id,payLoad.user.id,tickets_booked,total_price]);

    return {booking : booking};
    
};

const getUserBookingFromDB = async(id : Number)=>{
    const result = await pool.query(`
        SELECT * FROM bookings WHERE attendee_id=$1 ORDER BY id DESC   
    `,[id]);
    const data =[];

    for(const booking of result.rows){
        const event = await pool.query(`
            SELECT id,title,date,location FROM events WHERE id=$1    
        `,[booking.event_id]);

        data.push({
            "id" : booking.id,
            "event" : event.rows[0],
            "tickets_booked": booking.tickets_booked,
            "total_price": booking.total_price,
            "status": booking.status,
            "created_at": booking.created_at
        });
    };
    return data;
};

const cancelBookingFromDB = async(id : number, user_id : number)=>{
    const result = await pool.query(`
        SELECT * FROM bookings WHERE id=$1
    `,[id]);
    if(result.rowCount===0){
        throw new AppError(404,"Booking not found");
    }
    if(result.rows[0].attendee_id != user_id){
        throw new AppError(403,"booking belongs to another user");
    }
    if(result.rows[0].status==="cancelled"){
        throw new AppError(409,"booking already cancelled");
    }

    const event = await pool.query(`
        SELECT date,available_seats FROM events WHERE id=$1
    `,[result.rows[0].event_id]);

    if(event.rows[0].date < Date.now()){
        throw new AppError(400,"booking cannot be cancelled after the event has started");
    }
    
    await pool.query(`
        UPDATE bookings SET status=$1,updated_at=NOW() WHERE id=$2   
    `,["cancelled",id]);
    
    const available_seats = event.rows[0].available_seats + result.rows[0].tickets_booked;

    await pool.query(`
        UPDATE events SET available_seats=$1,updated_at=NOW() WHERE id=$2    
    `,[available_seats,result.rows[0].event_id]);

    const updated_result = await pool.query(`SELECT * FROM bookings WHERE id=$1`,[id]);

    return updated_result;
};

export const bookingService = {
    bookEventTikcetIntoDB,
    getUserBookingFromDB,
    cancelBookingFromDB,
}