# Mini Loyiha 6: Pet Adoption Platform

Uy hayvonlarini asrab olish platformasi: e'lonlar, so'rovlar, rasm yuklash, tasdiqlash xati, xavfsizlik va API dokumentatsiya.
Barcha `Service` class'lar, `BaseController extends`, `.bind(this)` naqshi bilan yozilgan.

## Ishga tushirish

```bash
npm install
cp .env.example .env   # qiymatlarni to'ldiring
npm start
```

- Frontend (sayt): http://localhost:4000
- Swagger UI: http://localhost:4000/api-docs

## Frontend (bonus)

`public/` papkasida oddiy HTML + CSS + JavaScript (`fetch`). Backend bilan bitta serverda ochiladi.

Dizayn: Three.js bilan 3D sahna (panja, ip koptok, suyak), maxsus kursor, scroll animatsiyalari,
3D egiladigan kartochkalar, magnit tugmalar, marquee, shisha (glass) effekti, sahifalar orasida silliq o'tish.
`prefers-reduced-motion` yoqilgan bo'lsa, animatsiyalar o'chadi.

Ikonlar: [Lucide](https://lucide.dev) (ISC litsenziya), kerakli ikonlar `public/icons.svg` ga ajratib olingan.
Fotosuratlar: [Unsplash](https://unsplash.com) (bepul Unsplash litsenziyasi), sayt ularni `images.unsplash.com` dan ko'rsatadi.
Rasmi yuklanmagan e'lonlarga turiga mos standart foto chiqadi.

Demo ma'lumot: `npm run seed` (demo boqim uyi va 6 ta e'lon). Demo boqim uyi bilan kirish:
`demo.shelter@hayvonlar.uz` / `demo1234`

- E'lonlar ro'yxati, tur va shahar bo'yicha filtr, e'lon tafsilotlari
- Kirish va ro'yxatdan o'tish (asrab oluvchi yoki boqim uyi)
- Asrab oluvchi: "Asrab olmoqchiman" so'rovi, "So'rovlarim" sahifasi
- Boqim uyi: e'lon qo'shish, rasm yuklash, kelgan so'rovlarni tasdiqlash

## Endpointlar

| Metod | Yo'l | Tavsif | Kim |
|---|---|---|---|
| POST | `/auth/register` | ro'yxatdan o'tish | hamma |
| POST | `/auth/login` | kirish | hamma |
| GET | `/pets` | e'lonlar (filter: `species`, `city`) | hamma |
| GET | `/pets/:id` | bitta e'lon | hamma |
| POST | `/pets` | yangi e'lon | shelter, admin |
| POST | `/pets/:id/photo` | rasm yuklash (ImageKit) | shelter (o'z e'loni), admin |
| POST | `/pets/:id/adopt` | asrab olish so'rovi | adopter |
| GET | `/adoptions` | so'rovlar ro'yxati (frontend uchun qo'shimcha) | adopter, shelter, admin |
| PATCH | `/adoptions/:id/approve` | so'rovni tasdiqlash + email | shelter (o'z e'loni), admin |
| GET | `/api-docs` | Swagger UI | hamma |

## Qoidalar

- Rollar: `adopter` (asrab oluvchi), `shelter` (boqim uyi), `admin`. Ro'yxatdan o'tishda faqat `adopter` yoki `shelter` tanlanadi.
- Rasm: faqat `.jpg` / `.png`, maksimal 5MB. Field nomi: `photo`.
- So'rov tasdiqlangach, asrab oluvchiga email yuboriladi, hayvon `adopted` bo'ladi, qolgan so'rovlar `rejected` bo'ladi.
- Rate limit: umumiy 100/15min, auth 5/15min.

## Darslar bo'yicha

| Dars | Qayerda |
|---|---|
| D23 Service qatlami | `src/services/*.service.js` |
| D24 Multer + ImageKit | `src/config/multer.js`, `src/config/imagekit.js`, `upload.service.js` |
| D25 Nodemailer | `src/config/mailer.js`, `email.service.js` |
| D26 Security | `helmet`, `cors` (`src/index.js`), `rate.limiter.js`, `sanitize.js` |
| D27 Swagger + Zod | `src/config/swagger.js`, `src/validations/*`, `src/docs/auth/*` |
| D27.1 Swagger | `src/docs/pets/*`, `src/docs/adoptions/*`: bearerAuth, multipart, params, query |
