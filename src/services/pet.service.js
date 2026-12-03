import Pet from '../models/pet.model.js'
import { AppError } from '../errors/app.error.js'
import uploadService from './upload.service.js'

class PetService {
    async getAll({ species, city }) {
        const filter = {}
        if (species) filter.species = species
        if (city) {
            // shahar nomining bir qismi bo'yicha ham qidiramiz ("tosh" -> Toshkent), katta-kichik harfga qaramay
            const escaped = city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.city = { $regex: escaped, $options: 'i' }
        }

        return Pet.find(filter)
            .populate('shelter', 'name email')
            .sort({ createdAt: -1 })
    }

    async getById(id) {
        const pet = await Pet.findById(id).populate('shelter', 'name email')
        if (!pet) throw new AppError('Pet not found', 404)

        return pet
    }

    async create(data, shelterId) {
        return Pet.create({
            ...data,
            shelter: shelterId
        })
    }

    async uploadPhoto(id, file, user) {
        const pet = await Pet.findById(id)
        if (!pet) throw new AppError('Pet not found', 404)

        if (user.role !== 'admin' && pet.shelter.toString() !== user._id.toString()) {
            throw new AppError('You can upload photo only for your own pets', 403)
        }

        if (!file) throw new AppError('Photo is required (field name: photo)', 400)

        const uploadedImage = await uploadService.uploadImage(
            file.buffer,
            `${Date.now()}-${file.originalname}`,
            '/pets'
        )

        // eski rasm bo'lsa, ImageKit'dan o'chirib tashlaymiz
        const oldFileId = pet.photo?.fileId
        pet.photo = { url: uploadedImage.url, fileId: uploadedImage.fileId }
        await pet.save()

        if (oldFileId) {
            await uploadService.deleteImage(oldFileId).catch(() => { })
        }

        return pet
    }
}

export default new PetService()
