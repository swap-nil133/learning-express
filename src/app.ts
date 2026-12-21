import express, { type Application } from "express";
import { authRoute } from "./modules/auth/auth.route";
import { errorMiddleware } from "./middleware/error.middleware";
import { eventRoute } from "./modules/event/event.route";

export const app : Application = express();
// corsOptions, cookieParser

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended : true}));

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);


app.use(errorMiddleware);