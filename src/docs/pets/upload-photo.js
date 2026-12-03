import { petIdParamSchema, petPhotoSchema } from "../../validations/petSchema.js";

export default {
    method: 'post',
    path: '/pets/{id}/photo',
    tags: ['Pets'],
    summary: 'Rasm yuklash, ImageKit (faqat .jpg/.png, max 5MB)',
    security: [{ bearerAuth: [] }],
    request: {
        params: petIdParamSchema,
        body: {
            content: {
                'multipart/form-data': {
                    schema: petPhotoSchema
                }
            }
        }
    },
    responses: {
        200: { description: 'Photo uploaded successfully' },
        400: { description: 'Only .jpg and .png files are allowed / max 5MB / photo is required' },
        401: { description: 'No token provided' },
        403: { description: 'Only the owner shelter or admin can upload' },
        404: { description: 'Pet not found' }
    }
}
