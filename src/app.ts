import express, { type Application } from "express";

export const app : Application = express();
// corsOptions, cookieParser

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended : true}));
