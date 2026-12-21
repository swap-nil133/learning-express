import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import jwt, { type SignOptions } from "jsonwebtoken";
import { config } from "../../config/env";

const signupUser = async(payLoad : any)=>{
    const {name, email, password, role} = payLoad;
    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1    
    `,[email]);
    if(user.rowCount === 1){
        throw new AppError(409,"email already registered");
    };

    const hashPassword = await bcrypt.hash(password,10);

    const result = await pool.query(`
        INSERT INTO users(name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING *   
    `,[name,email,hashPassword,role]);
    delete result.rows[0].password;
    return result;
};

const loginUser = async(payLoad : any)=>{
    const {email, password} = payLoad;
    const user = await pool.query(`
        SELECT id,name,email,password,role FROM users WHERE email=$1    
    `,[email]);
    if(user.rowCount===0){
        throw new AppError(401, "invalid email or password");
    }

    const matchPass = await bcrypt.compare(password,user.rows[0].password);
    if(!matchPass){
        throw new AppError(401, "invalid email or password");
    }

    const jwtPayLoad = {
        id : user.rows[0].id,
        role : user.rows[0].role,
    };

    const accessToken = jwt.sign(jwtPayLoad,config.jwt_access_secret, {expiresIn : config.jwt_expires_in});
    delete user.rows[0].password;
    return {token : accessToken, user : user.rows[0]}
};

export const authService ={
    signupUser,
    loginUser,
};