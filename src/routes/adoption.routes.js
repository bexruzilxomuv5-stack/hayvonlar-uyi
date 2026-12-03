import { Router } from "express";
import adoptionController from "../controllers/adoption.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router()

router.get('/', authMiddleware.protect, adoptionController.getAll)
router.patch('/:id/approve', authMiddleware.protect, authMiddleware.authorize('shelter', 'admin'), adoptionController.approve)

export default router
