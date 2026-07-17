import express from "express"
import bcrypt from "bcrypt"
import { prisma } from "../prisma.js";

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
    
});

router.post("/logout", async(req, res) => {
    
});

export default router;

