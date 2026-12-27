import express from "express";
import notFound from "./middlewares/notFound.js";
import authRouter from "./routes/auth.route.js";
import errorHandler from "./middlewares/errorHandler.js";
const app = express();

app.use(express.json());
app.use("/api/auth", authRouter);
app.use(notFound)
app.use(errorHandler)

export default app;