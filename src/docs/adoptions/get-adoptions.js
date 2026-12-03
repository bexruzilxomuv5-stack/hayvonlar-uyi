export default {
    method: 'get',
    path: '/adoptions',
    tags: ['Adoptions'],
    summary: "So'rovlar ro'yxati (adopter: o'zinikilar, shelter: o'z hayvonlariga kelganlar, admin: hammasi)",
    security: [{ bearerAuth: [] }],
    responses: {
        200: { description: 'Adoption requests found successfully' },
        401: { description: 'No token provided' }
    }
}
