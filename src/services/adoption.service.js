import Adoption from '../models/adoption.model.js'
import Pet from '../models/pet.model.js'
import { AppError } from '../errors/app.error.js'
import emailService from './email.service.js'

class AdoptionService {
    // adopter o'z so'rovlarini, shelter o'z hayvonlariga kelgan so'rovlarni, admin hammasini ko'radi
    async getAll(user) {
        const filter = {}
        if (user.role === 'adopter') {
            filter.adopter = user._id
        } else if (user.role === 'shelter') {
            const pets = await Pet.find({ shelter: user._id }).select('_id')
            filter.pet = { $in: pets.map(pet => pet._id) }
        }

        return Adoption.find(filter)
            .populate('pet', 'name species city status photo')
            .populate('adopter', 'name email')
            .sort({ createdAt: -1 })
    }

    async create(petId, adopterId, message) {
        const pet = await Pet.findById(petId)
        if (!pet) throw new AppError('Pet not found', 404)
        if (pet.status !== 'available') throw new AppError('This pet is already adopted', 400)

        const exists = await Adoption.findOne({ pet: petId, adopter: adopterId, status: 'pending' })
        if (exists) throw new AppError('You have already sent a request for this pet', 400)

        return Adoption.create({ pet: petId, adopter: adopterId, message })
    }

    async approve(id, user) {
        const adoption = await Adoption.findById(id)
            .populate('pet')
            .populate('adopter', 'name email')
        if (!adoption) throw new AppError('Adoption request not found', 404)
        if (!adoption.pet) throw new AppError('Pet not found', 404)

        if (user.role !== 'admin' && adoption.pet.shelter.toString() !== user._id.toString()) {
            throw new AppError('You can approve requests only for your own pets', 403)
        }

        if (adoption.status !== 'pending') {
            throw new AppError(`This request is already ${adoption.status}`, 400)
        }
        if (adoption.pet.status !== 'available') {
            throw new AppError('This pet is already adopted', 400)
        }

        adoption.status = 'approved'
        await adoption.save()

        // hayvon endi asrab olingan, qolgan so'rovlar rad etiladi
        await Pet.findByIdAndUpdate(adoption.pet._id, { status: 'adopted' })
        await Adoption.updateMany(
            { pet: adoption.pet._id, _id: { $ne: adoption._id }, status: 'pending' },
            { status: 'rejected' }
        )

        // email yuborilmasa ham tasdiqlash bekor bo'lmaydi
        let emailSent = true
        try {
            await emailService.sendAdoptionApproved({ user: adoption.adopter, pet: adoption.pet })
        } catch (err) {
            emailSent = false
            console.error('Email error:', err.message)
        }

        return { adoption, emailSent }
    }
}

export default new AdoptionService()
