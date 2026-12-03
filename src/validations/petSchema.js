import z from "zod";
import { SPECIES } from "../models/pet.model.js";

export const createPetSchema = z.object({
    name: z.string({ error: 'name is required' }).min(1).max(64),
    species: z.enum(SPECIES, { error: `species must be one of: ${SPECIES.join(', ')}` }),
    breed: z.string().max(64).optional(),
    age: z.number({ error: 'age must be a number' }).int().min(0).max(50),
    gender: z.enum(['male', 'female'], { error: "gender must be 'male' or 'female'" }).optional(),
    city: z.string({ error: 'city is required' }).min(1).max(64),
    description: z.string().max(500).optional()
}).meta({ id: 'CreatePetRequest' })

export const petQuerySchema = z.object({
    species: z.enum(SPECIES, { error: `species must be one of: ${SPECIES.join(', ')}` }).optional(),
    city: z.string().min(1).max(64).optional()
})

export const petIdParamSchema = z.object({
    id: z.string()
})

export const petPhotoSchema = z.object({
    photo: z.string().meta({ format: 'binary' })
}).meta({ id: 'PetPhotoUpload' })
