import {z as zod} from "zod";

const passwordSchema = zod.string()
    .min(8, "Password Must Be Atleast 8 Characters")
    .regex(/[A-Z]/, "Password Must Contain Atleast One Upper Case Letter")
    .regex(/[a-z]/, "Password Must Contain Atleast One Lower Case Letter")
    .regex(/[0-9]/, "Password Must Contain Atleast One Number")
    .regex(/[^A-Za-z0-9]/, "Password Must Contain Atleast One Special Character");

export const signUpSchema = zod.object({
    username: zod.string().min(3, "UserName Must Be Atleast 3 Characters"),
    email: zod.string().email("Invalid Email"),
    password: passwordSchema
});
export const loginSchema  = zod.object({
    username: zod.string().optional(),
    email: zod.string().email().optional(),
    password: zod.string().min(1, "Password Required")
}).refine(
    (data) => 
        data.username || data.email,
    { message: "UserName Or Email Required", path: ["username"] }
);
export const refreshSchema = zod.object({
    refreshToken: zod.string().min(1, "Refresh Token Required")
});

