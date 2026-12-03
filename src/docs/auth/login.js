import { loginSchema } from "../../validations/authSchema.js";

export default {
    method: 'post',
    path: '/auth/login',
    tags: ['Auth'],
    summary: 'Kirish',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: loginSchema
                }
            }
        }
    },
    responses: {
        200: { description: 'Successful login, accessToken is returned' },
        400: { description: 'Password is incorrect' },
        404: { description: 'User not found' },
        429: { description: 'Too many attempts (5 per 15 minutes)' }
    }
}
