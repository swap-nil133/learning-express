import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";

const createEventIntoDB =async(payLoad : any)=>{
    const {title,description,category,date,location,total_seats,price} = payLoad.body;
    const org_id = payLoad.user.id;

    const result = await pool.query(`
        INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *   
    `,[title,description,category,date,location,total_seats,total_seats,price,org_id]);
    
    return result;
};

const getAllEventFromDB =async()=>{
    const result = await pool.query(`
        SELECT * FROM events
    `);
    return result;
};

const getSingleEventFromDB =async(id : Number)=>{
    const result = await pool.query(`
        SELECT * FROM events WHERE id=$1
    `,[id]);
    if(result.rowCount===0){
        return {event : result};
    }
    const {organizer_id} = result.rows[0];
    const organizer = await pool.query(`
        SELECT id,name,email FROM users WHERE id=$1
    `,[organizer_id]);
    return {event : result, organizer};
};

const updateEventIntoDB =async(payLoad : any, event_id : number, user_id : number)=>{
    const event = await pool.query(`
        SELECT organizer_id,available_seats FROM events WHERE id=$1    
    `,[event_id]);
    if(event.rowCount===0){
        throw new AppError(404, "event not found");
    }
    if(event.rows[0].organizer_id != user_id){
        throw new AppError(403, "not the owner");
    }

    const {title,description,category,date,location,total_seats,price}= payLoad;
    let available_seats = event.rows[0].available_seats;
    if(total_seats!=null && total_seats>0){
        const booking = await pool.query(`
            SELECT tickets_booked FROM bookings WHERE event_id=$1 AND status=$2
        `,[event_id,'confirmed']);
        let sold = 0;
        for(let i=0;i<Number(booking.rowCount);i++){
            sold+=booking.rows[i].tickets_booked;
        };
        if(total_seats<sold){
            throw new AppError(400,"total_seats below tickets sold");
        }
        available_seats = total_seats-sold;
    };

    const result = await pool.query(`
        UPDATE events SET
        title= COALESCE($1, title),
        description= COALESCE($2, description), 
        category= COALESCE($3, category), 
        date= COALESCE($4, date), 
        location= COALESCE($5, location), 
        total_seats= COALESCE($6, total_seats), 
        available_seats= COALESCE($7, available_seats),
        price= COALESCE($8, price),
        updated_at = NOW() 
        WHERE id=$9 RETURNING *
    `,[title??null,description??null,category??null,date??null,location??null,total_seats??null,available_seats,price??null,event_id]);
    return result;
    
};

const deleteEventFromDB =async(event_id : number, user_id : number)=>{
    const event = await pool.query(`
        SELECT organizer_id FROM events WHERE id=$1    
    `,[event_id]);
    if(event.rowCount===0){
        throw new AppError(404, "event not found");
    }
    if(event.rows[0].organizer_id != user_id){
        throw new AppError(403, "not the owner");
    }

    const booking = await pool.query(`
        SELECT id FROM bookings WHERE event_id=$1 AND status=$2
    `,[event_id,'confirmed']);
    if(booking.rowCount!=0){
        throw new AppError(400, "event has confirmed bookings");
    }

    await pool.query(`
        DELETE FROM bookings WHERE event_id=$1
    `,[event_id]);

    await pool.query(`
        DELETE FROM events WHERE id=$1
    `,[event_id]);
    return null;
};

export const eventService = {
    createEventIntoDB,
    getAllEventFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB,
};