// Demo ma'lumotlar: katalog bo'sh turmasligi uchun
// Ishga tushirish: npm run seed
import 'dotenv/config'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import User from '../src/models/user.model.js'
import Pet from '../src/models/pet.model.js'

// Demo boqim uyi bilan kirish uchun: demo.shelter@hayvonlar.uz / demo1234
const DEMO_SHELTER = {
    name: 'Mehribon Boqim Uyi',
    email: 'demo.shelter@hayvonlar.uz',
    password: 'demo1234',
    role: 'shelter'
}

// Demo fotolar: Unsplash (bepul litsenziya)
const unsplash = (id) => ({ url: `https://images.unsplash.com/photo-${id}?w=800&q=75&auto=format&fit=crop` })

const DEMO_PETS = [
    { name: 'Momiq', species: 'cat', breed: 'British', age: 2, gender: 'female', city: 'Toshkent', description: "Juda yoqimtoy, quyoshda yotishni yaxshi ko'radi", photo: unsplash('1518791841217-8f162f1e1131') },
    { name: 'Rex', species: 'dog', breed: 'Labrador', age: 3, gender: 'male', city: 'Samarqand', description: "Sodiq va o'yinqaroq, bolalar bilan yaxshi chiqishadi", photo: unsplash('1552053831-71594a27632d') },
    { name: 'Kesha', species: 'bird', breed: "To'tiqush", age: 1, city: 'Buxoro', description: "Bir nechta so'zni gapira oladi", photo: unsplash('1552728089-57bdde30beb3') },
    { name: 'Paxmoq', species: 'rabbit', age: 1, gender: 'male', city: 'Toshkent', description: "Sabzini juda yaxshi ko'radi", photo: unsplash('1535241749838-299277b6305f') },
    { name: 'Laylo', species: 'cat', breed: 'Siam', age: 4, gender: 'female', city: 'Andijon', description: 'Tinch va mehribon mushuk', photo: unsplash('1514888286974-6c03e2ca1dba') },
    { name: 'Bobik', species: 'dog', age: 2, gender: 'male', city: "Farg'ona", description: "Uyni qo'riqlashni yaxshi ko'radi", photo: unsplash('1561037404-61cd46aa615b') }
]

await mongoose.connect(process.env.MONGO_URI)

let shelter = await User.findOne({ email: DEMO_SHELTER.email })
if (!shelter) {
    shelter = await User.create({
        ...DEMO_SHELTER,
        password: await bcrypt.hash(DEMO_SHELTER.password, 10)
    })
    console.log('Demo boqim uyi yaratildi')
}

const existing = await Pet.countDocuments({ shelter: shelter._id })
if (existing === 0) {
    await Pet.insertMany(DEMO_PETS.map((pet) => ({ ...pet, shelter: shelter._id })))
    console.log(`${DEMO_PETS.length} ta demo e'lon qo'shildi`)
} else {
    // eski demo e'lonlarda rasm bo'lmasa, fotoni qo'shib qo'yamiz
    let updated = 0
    for (const demo of DEMO_PETS) {
        const res = await Pet.updateOne(
            { shelter: shelter._id, name: demo.name, 'photo.url': { $exists: false } },
            { $set: { photo: demo.photo } }
        )
        updated += res.modifiedCount
    }
    console.log(`Demo e'lonlar allaqachon bor (${existing} ta), rasm qo'shildi: ${updated} ta`)
}

await mongoose.disconnect()
