import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import notesRoute from "./routes/notes.js";
import authRoutes from "./auth/route.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authMiddleware } from "./middleware/verifyToken.js";
import { prisma } from "./prisma.js";

const app = express();

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const generalLimiter = rateLimit({
    windowMs: 1000 * 60 * 15,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too Many Requests, Please Try Again",
        data: []
    }
});

const authLimiter = rateLimit({
    windowMs: 1000 * 60 * 15,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too Many Auth Requests, Please Try Again",
        data: []
    }
});
app.use(generalLimiter);
app.get("/", (req, res) => {
    res.json({message: "Welcome To Home Page"});
});
app.use("/auth", authLimiter, authRoutes);
app.use("/notes", authMiddleware, notesRoute);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});
app.use(errorHandler);
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server Listening at port : ${port}`);
});
