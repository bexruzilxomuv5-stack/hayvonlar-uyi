import { petIdParamSchema } from "../../validations/petSchema.js";
import { adoptRequestSchema } from "../../validations/adoptionSchema.js";

export default {
    method: 'post',
    path: '/pets/{id}/adopt',
    tags: ['Adoptions'],
    summary: "Asrab olish so'rovi (adopter)",
    security: [{ bearerAuth: [] }],
    request: {
        params: petIdParamSchema,
        body: {
            content: {
                'application/json': {
                    schema: adoptRequestSchema
                }
            }
        }
    },
    responses: {
        201: { description: 'Adoption request sent' },
        400: { description: 'Pet is already adopted or request already sent' },
        401: { description: 'No token provided' },
        403: { description: 'Adopter role required' },
        404: { description: 'Pet not found' }
    }
}
