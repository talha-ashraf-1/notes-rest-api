export function roleBasedAccess(...allowedRoles){
    return (req, res, next) => {
        if(!req.user || !allowedRoles.includes(req.user.role)){
            return res.status(403).json({
                success: false,
                message: "You're Not Allowed to Perform this Shit",
                data: []
            });
        }
        next();
    };
}