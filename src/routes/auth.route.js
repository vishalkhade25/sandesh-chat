import express from "express";
import { signUp } from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.js"
import { signupSchema } from "../validators/auth.validator.js";

const authRouter = express.Router();

authRouter.post("/signup",validate(signupSchema),signUp)

export default authRouter;