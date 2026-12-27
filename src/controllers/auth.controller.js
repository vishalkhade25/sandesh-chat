import { registerUser } from "../services/auth.service.js";

const signUp = async(req, res) =>{
    const user = await registerUser(req.body);

    res.status(201).json({ success: true, user })
};

export { signUp };