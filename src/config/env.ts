import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";
import path from "path";

dotenv.config({
    path : path.join(process.cwd(), '.env'),
});

export const config = {
    port : process.env.PORT,
    db_connection_string : process.env.DATABASE_URL as string,
    jwt_access_secret : process.env.JWT_ACCESS_SECRET as string,
    jwt_expires_in : (process.env.JWT_EXPIRES_IN || "1d") as NonNullable<SignOptions["expiresIn"]>,
};