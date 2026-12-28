import jwt from "jsonwebtoken"

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export const setTokenCookie = (res, userId) =>{
    const token = jwt.sign({userId}, process.env.JWT_SECRET, { expiresIn : "7d"})

    res.cookie("token", token, {
        httpOnly : true,
        secure : process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SEVEN_DAYS,
    })
};

export const clearTokenCookie = (res) => {
    res.clearCookie("token", {
        httpOnly : true,
        secure : process.env.NODE_ENV === "production",
        sameSite: "lax",
    })
}