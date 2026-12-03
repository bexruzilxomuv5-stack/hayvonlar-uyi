import rateLimit from 'express-rate-limit'

// umumiy: 15 daqiqada 100 ta so'rov
export const generalLimiter = rateLimit({
    windowMs: 1000 * 60 * 15,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests! Please try in 15 minutes' }
})

// auth: 15 daqiqada 5 ta urinish
export const authLimiter = rateLimit({
    windowMs: 1000 * 60 * 15,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many attempts! Please try in 15 minutes' }
})
