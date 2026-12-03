import { BaseController } from "./base.controller.js";
import petService from "../services/pet.service.js";

class PetController extends BaseController {
    constructor() {
        super()

        this.getAll = this.getAll.bind(this)
        this.getById = this.getById.bind(this)
        this.create = this.create.bind(this)
        this.uploadPhoto = this.uploadPhoto.bind(this)
    }

    async getAll(req, res) {
        try {
            const pets = await petService.getAll(req.query)

            return this.sendSuccess(res, { total: pets.length, pets })
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async getById(req, res) {
        try {
            const pet = await petService.getById(req.params.id)

            return this.sendSuccess(res, pet)
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async create(req, res) {
        try {
            const pet = await petService.create(req.body, req.user._id)

            return this.sendSuccess(res, pet, 201)
        } catch (err) {
            return this.handleError(res, err)
        }
    }

    async uploadPhoto(req, res) {
        try {
            const pet = await petService.uploadPhoto(req.params.id, req.file, req.user)

            return this.sendSuccess(res, {
                message: 'Photo uploaded successfully',
                pet
            })
        } catch (err) {
            return this.handleError(res, err)
        }
    }
}

export default new PetController()
