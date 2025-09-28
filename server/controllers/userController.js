import { response } from "express";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs"
import cloudinary from "../lib/cloudinary.js"


// SignUp new user

export const signup = async(req, res) =>{
    const { fullName, email, password, bio} = req.body;

    try {
        // if nothing these exits
        if (!fullName || !email || !password || !bio){
            return res.json({success: false, message: "Missing details"})
        }

        // check using User model whether any user exist or not with same email
        const user = await User.findOne({email});
        if(user){
            return res.json({success: false, message: "Account already exists"})
        }

        // if no user exist, then create bcrypt password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //create new user in db
        const newUser = await User.create({
            fullName, email, password: hashedPassword, bio
        });

        //generate token to authenticate user using JWT which is defined in function "generateToken" in utils.js file
        const token = generateToken(newUser._id)

        res.json({success: true, userData: newUser, token, message: "Account created successfully"})
    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}


// User login

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const userData = await User.findOne({email})

        const isPasswordCorrect = await bcrypt.compare(password, userData.password)

        if(!isPasswordCorrect){
            return res.json({success: false, message: "Invalid credentials"})
        }

        // if passwrod is correct generate the token and send it in response
        const token = generateToken(userData._id)
        res.json({success: true, userData, token, message: "Login successfully"})
    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}


// controller to check if user is authenticated or not

export const checkAuth = (req, res) =>{
   res.json({success: true, user: req.user}) 
}


// cloudinary to update profile details

export const updateProfile = async (req, res) => {
    try {
        const {profilePic, bio, fullName} = req.body;

        const userId = req.user._id
        let updatedUser;

        // adds new data if not exists
        if(!profilePic){
            updatedUser = await User.findByIdAndUpdate(userId, {bio, fullName}, {new: true})
        } else {
            const upload = await cloudinary.uploader.upload(profilePic);

            updatedUser = await User.findByIdAndUpdate(userId, {profilePic: upload.secure_url, bio, fullName}, {new: true})
        }

        res.json({success: true, user: updatedUser})
    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}