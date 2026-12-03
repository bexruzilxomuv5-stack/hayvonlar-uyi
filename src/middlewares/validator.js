import { BaseController } from "../controllers/base.controller.js";

class Validator extends BaseController {
    constructor() {
        super()
        this.body = this.body.bind(this)
        this.query = this.query.bind(this)
    }

    body(schema) {
        return (req, res, next) => {
            try {
                const result = schema.safeParse(req.body ?? {})
                if (!result.success) {
                    const errors = result.error.issues.map(e => e.message)
                    return res.status(400).json({ errors })
                }

                req.body = result.data
                next()
            } catch (err) {
                return this.handleError(res, err)
            }
        }
    }

    query(schema) {
        return (req, res, next) => {
            try {
                const result = schema.safeParse(req.query ?? {})
                if (!result.success) {
                    const errors = result.error.issues.map(e => e.message)
                    return res.status(400).json({ errors })
                }

                req.query = result.data
                next()
            } catch (err) {
                return this.handleError(res, err)
            }
        }
    }
}

export default new Validator()
