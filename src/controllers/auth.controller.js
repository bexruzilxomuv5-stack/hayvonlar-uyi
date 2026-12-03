import { BaseController } from "./base.controller.js";
import authService from "../services/auth.service.js";

class AuthController extends BaseController {
    constructor() {
        super()

        this.register = this.register.bind(this)
        this.login = this.login.bind(this)
    }

    async register(req, res) {
        try {
            const { accessToken, user } = await authService.register(req.body)

            return this.sendSuccess(res, {
                message: 'Successful registration',
                accessToken,
                user: { id: user._id, name: user.name, email: user.email, role: user.role }
            }, 201)
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async login(req, res) {
        try {
            const { accessToken, user } = await authService.login(req.body)

            return this.sendSuccess(res, {
                message: 'Successful login',
                accessToken,
                user: { id: user._id, name: user.name, email: user.email, role: user.role }
            })
        } catch (err) {
            return this.handleError(res, err)
        }
    }
}

export default new AuthController()
