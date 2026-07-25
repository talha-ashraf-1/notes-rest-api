export const validate = (Schema, source = "body") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if(!result.success){
            return res.status(400).json({
                success: false,
                message: result.error.issues[0].message,
                data: []
            });
        }
        req[source] = req.data;
        next();
    }
}