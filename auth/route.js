import express from "express"
import bcrypt from "bcrypt"
import { prisma } from "../prisma.js";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post("/signUp", async(req, res) => {
    const {username, email, password} = req.body;
    if(!username || !email || !password){
        return res.status(400).json({
            success: false,
            message: "UserName, Email and Password are required",
            data: []
        });
    }
    const isUsernameValid = await prisma.user.findUnique({
        where: {username: username}
    });
    const isEmailValid = await prisma.user.findUnique({
        where: {email: email}
    });
    if(isEmailValid){
        return res.status(409).json({
            success: false,
            message: "Email Already Exists",
            data: []
        });
    }
    if(isUsernameValid){
        return res.status(409).json({      // 409 represents Conflicts
            success: false,
            message: "Username ALready Exists",
            data: []
        });
    }
    try{
        const hashedPass = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {username, password: hashedPass, email}
        });
        const { password: _, ...cleanedData } = user;
        return res.status(201).json({
            success: true,
            message: "User Created",
            data: cleanedData
        });
    } catch (error){
        return res.status(500).json({      // 500 represents Internal Server Error
            success: false,
            message: error.message,
            data: [],
        });
    }
});

router.post("/login", async(req, res) => {
    const {username, password, email} = req.body;
    if(!username && !email){
        return res.status(400).json({      // 400 represent Bad Request( Missing Parameters)
            success: false,
            message: "UserName Or Email Required",
            data: []
        });
    } if(!password){
        return res.status(400).json({
            success: false,
            message: "Password Required",
            data: []
        });
    }
    const user = await prisma.user.findFirst({
        where: {
            OR: [ {username}, {email} ]
        }
    });
    if(!user){
        return res.status(401).json({      // 401 represent un-authorized access
            success: false,
            message: "Invalid UserName, Email Or Password",
            data: []
        });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if(!isPasswordValid){
        return res.status(401).json({
            success: false,
            message: "Invalid UserName, Email Or Password",
            data: []
        });
    }
    const token = jwt.sign(
        { userId: user.id, username: user.username },
        process.env.JWT_SECRET,
        {expiresIn: "1m"}
    );
    return res.status(200).json({
        success: true,
        message: "Login SuccessFull",
        data: {token}
    });
});

router.post("/logout", async(req, res) => {
    
});

export default router;

