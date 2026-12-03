// Token va foydalanuvchini brauzerda saqlash
const storage = {
    get(key) {
        try { return localStorage.getItem(key) } catch { return null }
    },
    set(key, value) {
        try { localStorage.setItem(key, value) } catch { }
    },
    remove(key) {
        try { localStorage.removeItem(key) } catch { }
    }
}

const auth = {
    getToken() {
        return storage.get('token')
    },
    getUser() {
        try { return JSON.parse(storage.get('user')) } catch { return null }
    },
    save(token, user) {
        storage.set('token', token)
        storage.set('user', JSON.stringify(user))
    },
    clear() {
        storage.remove('token')
        storage.remove('user')
    }
}

// Backend xabarlari inglizcha (API uchun), saytda esa o'zbekcha ko'rsatamiz
const UZ_MESSAGES = {
    // auth
    'This email already exists': "Bu email bilan allaqachon ro'yxatdan o'tilgan. \"Kirish\" bo'limidan kiring",
    'User not found': 'Bunday foydalanuvchi topilmadi',
    'Password is incorrect': "Parol noto'g'ri",
    'No token provided, access denied': 'Avval tizimga kiring',
    'Invalid or expired token': 'Sessiya tugadi, qaytadan kiring',
    'Too many attempts! Please try in 15 minutes': "Urinishlar juda ko'p! 15 daqiqadan keyin qayta urinib ko'ring",
    'Too many requests! Please try in 15 minutes': "So'rovlar juda ko'p! 15 daqiqadan keyin qayta urinib ko'ring",
    // validatsiya
    'name is required': 'Ismni kiriting',
    'email is required': 'Emailni kiriting',
    'incorrect email format': "Email noto'g'ri formatda",
    'password is required': 'Parolni kiriting',
    'password must be 6 characters at least': "Parol kamida 6 ta belgidan iborat bo'lishi kerak",
    "role must be 'adopter' or 'shelter'": 'Rolni tanlang: asrab oluvchi yoki boqim uyi',
    'age must be a number': "Yoshni raqam bilan kiriting",
    "gender must be 'male' or 'female'": 'Jinsini tanlang',
    'city is required': 'Shaharni kiriting',
    'message must be 500 characters at most': "Xabar 500 ta belgidan oshmasligi kerak",
    // e'lonlar va rasmlar
    'Pet not found': "E'lon topilmadi",
    'Invalid id format': "Noto'g'ri manzil (id)",
    'Only .jpg and .png files are allowed': 'Faqat .jpg yoki .png rasm yuklash mumkin',
    'Photo size must be 5MB at most': "Rasm hajmi 5MB dan oshmasligi kerak",
    'Photo is required (field name: photo)': 'Rasm faylini tanlang',
    'You can upload photo only for your own pets': "Faqat o'z e'loningizga rasm yuklay olasiz",
    'Error in uploading file': 'Rasmni yuklashda xatolik yuz berdi, qayta urinib ko\'ring',
    // asrab olish
    'This pet is already adopted': 'Bu hayvon allaqachon asrab olingan',
    'You have already sent a request for this pet': "Bu hayvon uchun allaqachon so'rov yuborgansiz",
    'Adoption request not found': "So'rov topilmadi",
    'You can approve requests only for your own pets': "Faqat o'z hayvonlaringizga kelgan so'rovlarni tasdiqlay olasiz",
    'This request is already approved': "Bu so'rov allaqachon tasdiqlangan",
    'This request is already rejected': "Bu so'rov allaqachon rad etilgan",
    'Route not found': 'Sahifa topilmadi'
}

function toUzbek(message) {
    if (UZ_MESSAGES[message]) return UZ_MESSAGES[message]
    if (message.startsWith('Not enough permission')) return "Bu amal uchun ruxsatingiz yo'q"
    if (message.startsWith('species must be one of')) return 'Hayvon turini tanlang'
    // Zod'ning standart xabarlari
    if (/too big|too long|at most/i.test(message)) return 'Kiritilgan matn juda uzun'
    if (/too small|at least/i.test(message)) return "Maydonni to'ldiring"
    if (/invalid input|expected/i.test(message)) return "Ma'lumot noto'g'ri kiritilgan"
    return message
}

// Backend bilan ishlash (fetch)
const api = {
    async request(path, { method = 'GET', body, form } = {}) {
        const headers = {}
        const token = auth.getToken()
        if (token) headers.Authorization = `Bearer ${token}`

        let payload
        if (form) {
            payload = form
        } else if (body !== undefined) {
            headers['Content-Type'] = 'application/json'
            payload = JSON.stringify(body)
        }

        let res
        try {
            res = await fetch(path, { method, headers, body: payload })
        } catch {
            throw Object.assign(new Error("Server bilan aloqa yo'q"), { status: 0 })
        }

        let data = {}
        try { data = await res.json() } catch { }

        if (!res.ok) {
            const messages = data.errors || [data.error || 'Xatolik yuz berdi']
            const message = [...new Set(messages.map(toUzbek))].join('. ')
            throw Object.assign(new Error(message), { status: res.status })
        }
        return data
    },

    register(data) { return this.request('/auth/register', { method: 'POST', body: data }) },
    login(data) { return this.request('/auth/login', { method: 'POST', body: data }) },

    getPets(filters = {}) {
        const params = new URLSearchParams()
        if (filters.species) params.set('species', filters.species)
        if (filters.city) params.set('city', filters.city)
        const query = params.toString()
        return this.request(`/pets${query ? `?${query}` : ''}`)
    },
    getPet(id) { return this.request(`/pets/${id}`) },
    createPet(data) { return this.request('/pets', { method: 'POST', body: data }) },
    uploadPhoto(id, file) {
        const form = new FormData()
        form.append('photo', file)
        return this.request(`/pets/${id}/photo`, { method: 'POST', form })
    },

    adopt(petId, message) {
        return this.request(`/pets/${petId}/adopt`, { method: 'POST', body: message ? { message } : {} })
    },
    getAdoptions() { return this.request('/adoptions') },
    approve(id) { return this.request(`/adoptions/${id}/approve`, { method: 'PATCH' }) }
}
