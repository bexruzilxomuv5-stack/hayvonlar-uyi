import z from "zod";

export const registerSchema = z.object({
    name: z.string({ error: 'name is required' }).min(1).max(64),
    email: z.string({ error: 'email is required' }).email('incorrect email format'),
    password: z.string({ error: 'password is required' }).min(6, 'password must be 6 characters at least').max(64),
    // admin rolini ro'yxatdan o'tishda tanlab bo'lmaydi (xavfsizlik)
    role: z.enum(['adopter', 'shelter'], { error: "role must be 'adopter' or 'shelter'" }).default('adopter')
}).meta({ id: 'RegisterRequest' })

export const loginSchema = z.object({
    email: z.string({ error: 'email is required' }).email('incorrect email format'),
    password: z.string({ error: 'password is required' }).min(6, 'password must be 6 characters at least').max(64)
}).meta({ id: 'LoginRequest' })
