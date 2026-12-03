import multer from "multer";
import path from "node:path";

const storage = multer.memoryStorage()

const upload = multer({
    storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png']
        const allowedExtensions = ['.jpg', '.jpeg', '.png']
        const extension = path.extname(file.originalname).toLowerCase()

        if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
            cb(null, true)
        } else {
            cb(new Error('Only .jpg and .png files are allowed'), false)
        }
    }
})

// Multer xatolarini JSON ko'rinishida qaytarish uchun o'rab olamiz
export const uploadPetPhoto = (req, res, next) => {
    upload.single('photo')(req, res, (err) => {
        if (err) {
            const message = err.code === 'LIMIT_FILE_SIZE'
                ? 'Photo size must be 5MB at most'
                : err.message
            return res.status(400).json({ error: message })
        }
        next()
    })
}

export default upload
