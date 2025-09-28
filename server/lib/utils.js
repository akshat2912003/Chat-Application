import jwt from "jsonwebtoken"

// generating token using JWT

export const generateToken = (userId) =>{
    const token = jwt.sign({ userId }, process.env.JWT_SECRET);
    return token;
}