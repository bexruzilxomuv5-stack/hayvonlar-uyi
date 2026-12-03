import { Router } from "express";
import petController from "../controllers/pet.controller.js";
import adoptionController from "../controllers/adoption.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import validator from "../middlewares/validator.js";
import { uploadPetPhoto } from "../config/multer.js";
import { createPetSchema, petQuerySchema } from "../validations/petSchema.js";
import { adoptRequestSchema } from "../validations/adoptionSchema.js";

const router = Router()

router.get('/', validator.query(petQuerySchema), petController.getAll)
router.get('/:id', petController.getById)
router.post('/', authMiddleware.protect, authMiddleware.authorize('shelter', 'admin'), validator.body(createPetSchema), petController.create)
router.post('/:id/photo', authMiddleware.protect, authMiddleware.authorize('shelter', 'admin'), uploadPetPhoto, petController.uploadPhoto)
router.post('/:id/adopt', authMiddleware.protect, authMiddleware.authorize('adopter'), validator.body(adoptRequestSchema), adoptionController.create)

export default router
