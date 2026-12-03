import { createPetSchema } from "../../validations/petSchema.js";

export default {
    method: 'post',
    path: '/pets',
    tags: ['Pets'],
    summary: "Yangi e'lon (shelter yoki admin)",
    security: [{ bearerAuth: [] }],
    request: {
        body: {
            content: {
                'application/json': {
                    schema: createPetSchema
                }
            }
        }
    },
    responses: {
        201: { description: 'Pet created successfully' },
        400: { description: 'Validation error' },
        401: { description: 'No token provided' },
        403: { description: 'Shelter or admin role required' }
    }
}
