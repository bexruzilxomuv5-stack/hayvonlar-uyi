import { petQuerySchema } from "../../validations/petSchema.js";

export default {
    method: 'get',
    path: '/pets',
    tags: ['Pets'],
    summary: "E'lonlar ro'yxati (filter: species, city)",
    request: {
        query: petQuerySchema
    },
    responses: {
        200: { description: 'Pets found successfully' },
        400: { description: 'Invalid filter value' }
    }
}
