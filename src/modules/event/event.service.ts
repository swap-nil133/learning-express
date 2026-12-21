import { pool } from "../../config/db";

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

const updateEventIntoDB =async(payLoad : any)=>{

};

const deleteEventFromDB =async(id : Number)=>{
    const result = await pool.query(`
           DELETE FROM events WHERE id=$1
        `,[id]);
    return result;
};

export const eventService = {
    createEventIntoDB,
    getAllEventFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB,
};