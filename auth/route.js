import express from "express"
import bcrypt from "bcrypt"
import { prisma } from "../prisma.js";
import jwt from "jsonwebtoken";
import { validate } from "../middleware/validate.js";
import { signUpSchema, loginSchema, refreshSchema } from "../schemas/auth.schema.js";
import { authMiddleware } from "../middleware/verifyToken.js";

const router = express.Router();

function generateAccessToken(user){
    return jwt.sign(
        {userId: user.id, username: user.username, role: user.role},
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );
}

function generateRefreshToken(user){
    return jwt.sign(
        {userId: user.id},
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
}

router.post("/signUp", validate(signUpSchema), async(req, res) => {
    const {username, email, password} = req.body;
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

router.post("/login", validate(loginSchema), async(req, res) => {
    const {username, password, email} = req.body;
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

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.user.update({
        where: {id: user.id},
        data: {refreshToken}
    });

    return res.status(200).json({
        success: true,
        message: "Login SuccessFull",
        data: {accessToken, refreshToken}
    });
});

router.post("/refresh", validate(refreshSchema), async(req, res) => {
    const {refreshToken} = req.body;
    let decode;
    try {
        decode = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
        return res.status(403).json({
            success: false,
            message: "Invalid Or Expired Refresh Token",
            data: []
        });
    }
    const user = await prisma.user.findUnique({
        where: {id: decode.userId}
    });
    if(!user || user.refreshToken !== refreshToken){
        return res.status(403).json({
            success: false,
            message: "Refresh Token Not Recognized",
            data: []
        });
    }
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    await prisma.user.update({
        where: {id: user.id},
        data: {refreshToken: newRefreshToken}
    });
    return res.status(200).json({
        success: true,
        message: "Token Refreshed",
        data: { accessToken: newAccessToken, refreshToken: newRefreshToken }
    });
});

router.post("/logout", authMiddleware, async(req, res) => {
    try{
        await prisma.user.update({
            where: {id: req.user.userId},
            data: {refreshToken: null}
        });
        return res.status(200).json({
            success: true,
            message: "Logged out SuccessFully",
            data: []
        });
    } catch (error){
        return res.status(500).json({
            success: false,
            message: error.message,
            data: []
        });
    }
});

export default router;

