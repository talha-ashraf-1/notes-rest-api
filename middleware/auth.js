import jwt from "jsonwebtoken"

export function authMiddleware(req, res, next){
    const authheader = req.headers.authorization;
    if( !authheader || !authheader.startsWith("Bearer ")){
        return res.status(401).json({
            success: false,
            message: "No Token Provided",
            data: []
        });
    }
    const token = authheader.split(" ")[1];
    try{
        const decode = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = decode;      // { userId, username }
        next();
    } catch(err){
        if(err.name === "TokenExpiredError"){
            return res.status(401).json({
                success: false,
                message: "Token Expired",
                data: []
            });
        }
        return res.status(403).json({
            success: false,
            message: "Invalid Token",
            data: []
        });
    }
}