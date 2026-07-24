import express from "express";
import notesRoute from "./routes/notes.js";
import authRoutes from "./auth/route.js";
import { authMiddleware } from "./middleware/verifyToken.js";
import { prisma } from "./prisma.js";

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  next();
});
app.get("/", (req, res) => {
    res.json({message: "Welcome To Home Page"});
});
app.use("/auth", authRoutes);
app.use("/notes", authMiddleware, notesRoute);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});
app.listen(3000, () => {
    console.log("Server Listening at port 3000");
});
