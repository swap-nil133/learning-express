import express, { type Application } from "express";
import { authRoute } from "./modules/auth/auth.route";

export const app : Application = express();
// corsOptions, cookieParser

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended : true}));

app.use('/api/v1/auth', authRoute);