import { Router } from "express";
import authController from "../controllers/auth.controller.js";
import validator from "../middlewares/validator.js";
import { authLimiter } from "../middlewares/rate.limiter.js";
import { registerSchema, loginSchema } from "../validations/authSchema.js";

const router = Router()

router.post('/register', authLimiter, validator.body(registerSchema), authController.register)
router.post('/login', authLimiter, validator.body(loginSchema), authController.login)

export default router
