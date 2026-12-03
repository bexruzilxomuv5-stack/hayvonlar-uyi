import z from "zod";

export const adoptRequestSchema = z.object({
    message: z.string().max(500, 'message must be 500 characters at most').optional()
}).meta({ id: 'AdoptRequest' })

export const adoptionIdParamSchema = z.object({
    id: z.string()
})
