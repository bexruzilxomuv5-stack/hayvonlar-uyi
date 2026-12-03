import mongoSanitize from 'express-mongo-sanitize'

// express-mongo-sanitize Express 5 da req.query ni o'zgartira olmaydi,
// shuning uchun sanitize funksiyasini o'zimiz chaqiramiz
export function sanitize(req, res, next) {
    if (req.body) mongoSanitize.sanitize(req.body)
    if (req.params) mongoSanitize.sanitize(req.params)
    Object.defineProperty(req, 'query', {
        value: mongoSanitize.sanitize({ ...req.query }),
        writable: true,
        enumerable: true
    })
    next()
}
