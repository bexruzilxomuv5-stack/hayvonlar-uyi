import 'dotenv/config'
import { fileURLToPath } from 'node:url'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import swaggerUI from 'swagger-ui-express'
import { connectDB } from './db/db.js'
import { swaggerSpec } from './config/swagger.js'
import { sanitize } from './middlewares/sanitize.js'
import { generalLimiter } from './middlewares/rate.limiter.js'
import authRoutes from './routes/auth.routes.js'
import petRoutes from './routes/pet.routes.js'
import adoptionRoutes from './routes/adoption.routes.js'

const app = express()

// Hostingda (Render va h.k.) so'rovlar proxy orqali keladi: rate-limit har bir foydalanuvchining haqiqiy IP'sini ko'rishi uchun
app.set('trust proxy', 1)

// javoblarni gzip bilan siqamiz: JS/CSS/JSON ~3-4 barobar kichrayadi (3D kutubxona 1.3 MB -> ~0.3 MB)
app.use(compression())

// Security (D26): ImageKit va Unsplash rasmlari sahifada ko'rinishi uchun img-src ga ruxsat beramiz
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            'img-src': ["'self'", 'data:', 'https://ik.imagekit.io', 'https://images.unsplash.com']
        }
    }
}))
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())
app.use(sanitize)
app.use((req, res, next) => {
    console.log(req.method, req.url)
    next()
})

// Swagger UI (D27, D27.1)
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec, {
    customSiteTitle: 'Pet Adoption API Docs',
    swaggerOptions: {
        persistAuthorization: true
    }
}))

// Frontend (public papkasi): http://localhost:4000
app.use(express.static(fileURLToPath(new URL('../public', import.meta.url))))
// 3D sahna uchun Three.js kutubxonasi
app.use('/vendor/three', express.static(fileURLToPath(new URL('../node_modules/three/build', import.meta.url)), { maxAge: '30d' }))

app.use(generalLimiter)
app.use('/auth', authRoutes)
app.use('/pets', petRoutes)
app.use('/adoptions', adoptionRoutes)

// mavjud bo'lmagan route
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

// kutilmagan xatolar (masalan: noto'g'ri JSON)
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message })
})

await connectDB()

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
    console.log('Server is working...')
    console.log(`Api-Docs: http://localhost:${PORT}/api-docs`)
})
