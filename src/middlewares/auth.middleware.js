import jwt from "jsonwebtoken"
import { BaseController } from "../controllers/base.controller.js"
import { AppError } from "../errors/app.error.js"
import User from '../models/user.model.js'

class AuthMiddleware extends BaseController {
    constructor() {
        super()
        this.protect = this.protect.bind(this)
        this.authorize = this.authorize.bind(this)
    }

    async protect(req, res, next) {
        try {
            const authHeader = req.get('authorization')
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                throw new AppError('No token provided, access denied', 401)
            }

            const token = authHeader.split(' ')[1]

            let decoded
            try {
                decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
            } catch {
                throw new AppError('Invalid or expired token', 401)
            }

            const user = await User.findById(decoded.id).select('-password')
            if (!user) throw new AppError('User not found', 404)

            req.user = user
            next()
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    authorize(...roles) {
        return (req, res, next) => {
            try {
                if (!roles.includes(req.user.role)) {
                    throw new AppError(`Not enough permission, required role: ${roles.join(' or ')}`, 403)
                }

                next()
            } catch (err) {
                return this.handleError(res, err)
            }
        }
    }
}

export default new AuthMiddleware()
