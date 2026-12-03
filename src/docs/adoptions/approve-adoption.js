import { adoptionIdParamSchema } from "../../validations/adoptionSchema.js";

export default {
    method: 'patch',
    path: '/adoptions/{id}/approve',
    tags: ['Adoptions'],
    summary: "So'rovni tasdiqlash, adopter'ga email ketadi (shelter yoki admin)",
    security: [{ bearerAuth: [] }],
    request: {
        params: adoptionIdParamSchema
    },
    responses: {
        200: { description: 'Adoption request approved, email sent to adopter' },
        400: { description: 'Request is not pending or pet is already adopted' },
        401: { description: 'No token provided' },
        403: { description: 'Only the owner shelter or admin can approve' },
        404: { description: 'Adoption request not found' }
    }
}
