import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import setsRouter from "./routes/sets.js";

const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/sets", setsRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal server error" });
};
app.use(errorHandler);

export default app;