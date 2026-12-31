import express from "express";
import cookieParser from "cookie-parser";
import notFound from "./middlewares/notFound.js";
import authRoutes from "./routes/auth.route.js";
import errorHandler from "./middlewares/errorHandler.js";
import connectionRoutes from "./routes/connection.route.js";
import conversationRoutes from "./routes/conversation.route.js";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/connection", connectionRoutes);
app.use("/api/conversation",conversationRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
