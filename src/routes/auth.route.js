import express from "express";
import { auth } from "../middlewares/auth.js";
import { login, signUp, logout } from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.js";
import { loginSchema, signupSchema } from "../validators/auth.validator.js";

const authRoutes = express.Router();

authRoutes.post("/signup", validate(signupSchema), signUp);
authRoutes.post("/login", validate(loginSchema), login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default authRoutes;
