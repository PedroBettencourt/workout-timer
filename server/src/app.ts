import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import authRouter from "./routes/auth";
import setsRouter from "./routes/sets";

const app = express();

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/auth", authRouter);
app.use("/sets", setsRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal server error" });
};
app.use(errorHandler);

app.listen(3000, () => console.log("Server running on port 3000"));

export default app;