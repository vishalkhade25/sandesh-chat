import { registerUser, loginUser } from "../services/auth.service.js";
import { clearTokenCookie, setTokenCookie } from "../utils/token.js";

export const signUp = async(req, res) =>{
    const user = await registerUser(req.body);

    res.status(201).json({ success: true, message:"Sign Up Successful", user })
};

export const login = async(req, res) =>{
    const user = await loginUser(req.body);

    setTokenCookie(res, user.id);
    res.status(200).json({ success: true, message:"Login Successful", user })
};

export const logout = async(req, res)=>{
    clearTokenCookie(res);
    res.status(200).json({ success: true, message: "Logged out" });
}