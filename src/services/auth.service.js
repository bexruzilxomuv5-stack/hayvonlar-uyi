import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'
import { AppError } from '../errors/app.error.js'

class AuthService {
    generateAccessToken(user) {
        return jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: process.env.JWT_ACCESS_EXPIRES || '1d' }
        )
    }

    async register({ name, email, password, role }) {
        const exists = await User.findOne({ email })
        if (exists) throw new AppError('This email already exists', 400)

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({ name, email, password: hashedPassword, role })

        return {
            accessToken: this.generateAccessToken(user),
            user
        }
    }

    async login({ email, password }) {
        const user = await User.findOne({ email })
        if (!user) throw new AppError('User not found', 404)

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) throw new AppError('Password is incorrect', 400)

        return {
            accessToken: this.generateAccessToken(user),
            user
        }
    }
}

export default new AuthService()
