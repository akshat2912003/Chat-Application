import User from "../models/User.js";
import jwt from "jsonwebtoken"

// middleware will executes the before executing controller functions

// Middlewate to verify and authenticcate user and protect routes

export const protectRoute = async(req, res, next) => {
    try {
        //will send token frontend to header of every api request
        const token = req.headers.token;

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decodedToken.userId).select("-password");

        if(!user) return res.json({success : false, message: "User not found"})

        req.user = user;
        next();

    } catch (error) {
        console.log(error.message)
        return res.json({success : false, message: error.message})
    }
}
