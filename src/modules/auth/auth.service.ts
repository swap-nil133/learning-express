import bcrypt from "bcrypt";
import { pool } from "../../config/db";

const signupUser = async(payLoad : any)=>{
    const {name, email, password, role} = payLoad;
    const user = await pool.query(`
        SELECT id FROM users WHERE email=$1    
    `,[email]);
    if(user){
        
    }

    const hashPassword = await bcrypt.hash(password,10);

    const result = await pool.query(`
        INSERT INTO users(name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING *   
    `,[name,email,hashPassword,role]);
    delete result.rows[0].password;
    return result;
};

const loginUser = async(payLoad : any)=>{

};

export const authService ={
    signupUser,
    loginUser,
};