import mongoose from "mongoose";

// it, mushuk, qush, quyon, ot, kemiruvchi, sudralib yuruvchi, baliq, boshqa
export const SPECIES = ['dog', 'cat', 'bird', 'rabbit', 'horse', 'rodent', 'reptile', 'fish', 'other']

const petSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxLength: 64
    },
    species: {
        type: String,
        enum: SPECIES,
        required: true
    },
    breed: {
        type: String,
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 0
    },
    gender: {
        type: String,
        enum: ['male', 'female']
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true,
        maxLength: 500
    },
    photo: {
        url: { type: String, trim: true },
        fileId: { type: String, trim: true }
    },
    status: {
        type: String,
        enum: ['available', 'adopted'],
        default: 'available'
    },
    shelter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true })

export default mongoose.model('Pet', petSchema)
