import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const auth = (req, res, next) => {
    const { token } = req.cookies;

    if(!token){
        throw new AppError("Please log in", 401);
    };

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
    } catch(error){
        console.log(error);
        
        throw new AppError("Invalid or Expired Token", 401);
    }
    next();
}