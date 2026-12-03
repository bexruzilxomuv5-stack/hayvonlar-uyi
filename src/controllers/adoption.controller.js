import { BaseController } from "./base.controller.js";
import adoptionService from "../services/adoption.service.js";

class AdoptionController extends BaseController {
    constructor() {
        super()

        this.getAll = this.getAll.bind(this)
        this.create = this.create.bind(this)
        this.approve = this.approve.bind(this)
    }

    async getAll(req, res) {
        try {
            const adoptions = await adoptionService.getAll(req.user)

            return this.sendSuccess(res, { total: adoptions.length, adoptions })
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async create(req, res) {
        try {
            const adoption = await adoptionService.create(req.params.id, req.user._id, req.body.message)

            return this.sendSuccess(res, {
                message: 'Adoption request sent',
                adoption
            }, 201)
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async approve(req, res) {
        try {
            const { adoption, emailSent } = await adoptionService.approve(req.params.id, req.user)

            return this.sendSuccess(res, {
                message: emailSent
                    ? 'Adoption request approved, email sent to adopter'
                    : 'Adoption request approved, but email could not be sent',
                emailSent,
                adoption
            })
        } catch (err) {
            return this.handleError(res, err)
        }
    }
}

export default new AdoptionController()
