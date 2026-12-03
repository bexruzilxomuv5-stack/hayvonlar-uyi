import { registerSchema } from "../../validations/authSchema.js";

export default {
    method: 'post',
    path: '/auth/register',
    tags: ['Auth'],
    summary: "Ro'yxatdan o'tish (role: adopter yoki shelter)",
    request: {
        body: {
            content: {
                'application/json': {
                    schema: registerSchema
                }
            }
        }
    },
    responses: {
        201: { description: 'Successful registration' },
        400: { description: 'Validation error or this email already exists' },
        429: { description: 'Too many attempts (5 per 15 minutes)' }
    }
}
