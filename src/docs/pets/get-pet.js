import { petIdParamSchema } from "../../validations/petSchema.js";

export default {
    method: 'get',
    path: '/pets/{id}',
    tags: ['Pets'],
    summary: "Bitta e'lon",
    request: {
        params: petIdParamSchema
    },
    responses: {
        200: { description: 'Pet found successfully' },
        400: { description: 'Invalid id format' },
        404: { description: 'Pet not found' }
    }
}
