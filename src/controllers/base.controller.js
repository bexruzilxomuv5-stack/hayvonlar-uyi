export class BaseController {
    constructor() {
        this.handleError = this.handleError.bind(this)
        this.sendSuccess = this.sendSuccess.bind(this)
    }

    sendSuccess(res, data, statusCode = 200) {
        return res.status(statusCode).json(data)
    }

    handleError(res, error) {
        // noto'g'ri MongoDB id (masalan: /pets/123)
        if (error.name === 'CastError') {
            return res.status(400).json({ error: 'Invalid id format' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message })
        }

        const statusCode = error.statusCode || 500
        return res.status(statusCode).json({
            error: error.message
        })
    }
}
