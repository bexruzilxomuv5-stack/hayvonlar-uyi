// Unsplash rasmlari (bepul litsenziya): rasmi yo'q e'lonlar uchun turiga mos standart foto
const photo = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`

const SPECIES = {
    dog: { label: 'It', icon: 'dog', photo: photo('1558788353-f76d92427f16') },
    cat: { label: 'Mushuk', icon: 'cat', photo: photo('1574158622682-e40e69881006') },
    bird: { label: 'Qush', icon: 'bird', photo: photo('1552728089-57bdde30beb3') },
    rabbit: { label: 'Quyon', icon: 'rabbit', photo: photo('1585110396000-c9ffd4e4b308') },
    horse: { label: 'Ot', icon: 'horse', photo: photo('1553284965-83fd3e82fa5a') },
    rodent: { label: 'Kemiruvchi', icon: 'rat', photo: photo('1548767797-d8c844163c4c') },
    reptile: { label: 'Sudralib yuruvchi', icon: 'turtle', photo: photo('1437622368342-7a3d73a34c8f') },
    fish: { label: 'Baliq', icon: 'fish', photo: photo('1522069169874-c58ec4b76be5') },
    other: { label: 'Boshqa', icon: 'squirrel', photo: photo('1425082661705-1834bfd09dca') }
}
const STATUS = {
    available: "Bo'sh",
    adopted: 'Asrab olingan',
    pending: 'Kutilmoqda',
    approved: 'Tasdiqlangan',
    rejected: 'Rad etilgan'
}
const GENDER = { male: 'Erkak', female: "Urg'ochi" }
const ROLE = { adopter: 'Asrab oluvchi', shelter: 'Boqim uyi', admin: 'Admin' }

const state = { user: auth.getUser() }
const $ = (selector) => document.querySelector(selector)

// ---------- Yordamchi funksiyalar ----------
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]))
}

// Lucide ikonkasi (public/icons.svg)
function icon(name, className = '') {
    return `<svg class="icon ${className}" aria-hidden="true"><use href="/icons.svg#${name}"></use></svg>`
}

let toastTimer
function toast(message, type = 'success') {
    const el = $('#toast')
    el.innerHTML = `${icon(type === 'error' ? 'x' : 'check')}<span>${escapeHtml(message)}</span>`
    el.className = `toast toast--${type}`
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3500)
}

function handleError(err) {
    if (err.status === 401 && state.user) {
        logout()
        toast('Sessiya tugadi, qaytadan kiring', 'error')
        return
    }
    toast(err.message, 'error')
}

function speciesOf(pet) {
    return SPECIES[pet?.species] || SPECIES.other
}

function petImage(pet, className) {
    const src = pet?.photo?.url || speciesOf(pet).photo
    return `<img class="${className}" src="${escapeHtml(src)}" alt="${escapeHtml(pet?.name || '')}" loading="lazy">`
}

function ageText(age) {
    return Number(age) === 0 ? '1 yoshgacha' : `${age} yosh`
}

function badge(status) {
    return `<span class="badge badge--${escapeHtml(status)}">${STATUS[status] || escapeHtml(status)}</span>`
}

function empty(text, iconName = 'paw-print') {
    return `<div class="empty">${icon(iconName, 'empty__icon')}<span>${text}</span></div>`
}

function isShelter() {
    return state.user && ['shelter', 'admin'].includes(state.user.role)
}

function fillSpeciesSelects() {
    const options = Object.entries(SPECIES)
        .map(([value, s]) => `<option value="${value}">${s.label}</option>`)
        .join('')
    $('#filter-form select[name="species"]').insertAdjacentHTML('beforeend', options)
    $('#pet-form select[name="species"]').innerHTML = options
    renderSpeciesChips()
}

// ---------- Filtr: tur chiplari ----------
function renderSpeciesChips() {
    const chip = (value, label, iconName) => `
        <button type="button" class="chip" data-species="${value}" aria-pressed="false">
            ${icon(iconName)}<span>${label}</span><span class="chip__count" data-count-for="${value}"></span>
        </button>`
    $('#species-chips').innerHTML = chip('', 'Barchasi', 'paw-print')
        + Object.entries(SPECIES).map(([value, s]) => chip(value, s.label, s.icon)).join('')
    updateFilterUI()
}

// har bir tur bo'yicha nechta e'lon borligi (filtrsiz natijadan hisoblanadi)
function updateSpeciesCounts(pets) {
    const counts = { '': pets.length }
    pets.forEach((pet) => { counts[pet.species] = (counts[pet.species] || 0) + 1 })
    document.querySelectorAll('[data-count-for]').forEach((el) => {
        el.textContent = counts[el.dataset.countFor] || 0
    })
}

function updateFilterUI() {
    const form = $('#filter-form')
    const species = form.species.value
    const city = form.city.value.trim()

    document.querySelectorAll('#species-chips .chip').forEach((chip) => {
        const active = chip.dataset.species === species
        chip.classList.toggle('chip--active', active)
        chip.setAttribute('aria-pressed', String(active))
    })
    $('[data-clear-city]').classList.toggle('hidden', !form.city.value)
    $('.search-box__kbd').classList.toggle('hidden', !!form.city.value)
    $('#filter-reset').classList.toggle('hidden', !species && !city)
}

// ---------- Navigatsiya ----------
function renderNav() {
    const view = location.hash.slice(1) || 'pets'
    const link = (hash, text, iconName) =>
        `<a href="#${hash}" class="nav__link ${view === hash ? 'nav__link--active' : ''}">${icon(iconName)}${text}</a>`

    let html = link('pets', "E'lonlar", 'paw-print')
    if (!state.user) {
        html += link('auth', 'Kirish', 'user')
    } else {
        if (isShelter()) html += link('dashboard', 'Boshqaruv paneli', 'layout-dashboard')
        if (state.user.role === 'adopter') html += link('requests', "So'rovlarim", 'inbox')
        html += `<span class="nav__user">${icon('user')}${escapeHtml(state.user.name)} · ${ROLE[state.user.role] || ''}</span>`
        html += `<button type="button" id="logout-btn" class="btn btn--ghost btn--small">${icon('log-out')}Chiqish</button>`
    }
    $('#nav').innerHTML = html
}

let currentView = null
function showView(name) {
    document.querySelectorAll('.view').forEach((el) => el.classList.add('hidden'))
    const view = $(`#view-${name}`)
    view.classList.remove('hidden')

    // sahifa almashganda silliq kirish animatsiyasi va tepaga qaytish
    if (currentView !== name) {
        view.classList.remove('view-enter')
        void view.offsetWidth
        view.classList.add('view-enter')
        if (currentView !== null) window.scrollTo({ top: 0 })
        currentView = name
    }
}

function router() {
    let view = location.hash.slice(1) || 'pets'

    if (view === 'auth' && state.user) view = 'pets'
    if (view === 'dashboard' && !isShelter()) view = state.user ? 'pets' : 'auth'
    if (view === 'requests' && state.user?.role !== 'adopter') view = state.user ? 'pets' : 'auth'
    if (!['pets', 'auth', 'dashboard', 'requests'].includes(view)) view = 'pets'

    if (location.hash.slice(1) !== view) {
        location.hash = view
        return
    }

    renderNav()
    showView(view)
    if (view === 'pets') loadPets()
    if (view === 'dashboard') loadDashboard()
    if (view === 'requests') loadMyRequests()
}

function logout() {
    auth.clear()
    state.user = null
    switchTab('login')
    location.hash = 'pets'
    renderNav()
}

// ---------- E'lonlar ----------
let petsRequestId = 0
let lastFiltersKey = null
let filterTimer

async function loadPets({ force = true } = {}) {
    const form = $('#filter-form')
    const filters = {
        species: form.species.value,
        city: form.city.value.trim()
    }

    // jonli qidiruvda bir xil filtr bilan qayta so'rov yubormaymiz
    const key = JSON.stringify(filters)
    if (!force && key === lastFiltersKey) return
    lastFiltersKey = key

    const grid = $('#pets-grid')
    const requestId = ++petsRequestId
    if (!grid.querySelector('.pet-card')) grid.innerHTML = empty('Yuklanmoqda...', 'clock')
    grid.classList.add('is-loading')

    try {
        const { total, pets } = await api.getPets(filters)
        if (requestId !== petsRequestId) return // eskirgan javobni e'tiborsiz qoldiramiz

        const filtered = filters.species || filters.city
        if (!filtered) updateSpeciesCounts(pets)
        $('#pets-count').innerHTML = filtered
            ? `${icon('search')}Topildi: ${total} ta e'lon`
            : `${icon('heart')}${total} ta do'st yangi uy kutmoqda`
        grid.innerHTML = pets.length
            ? pets.map(renderPetCard).join('')
            : empty(filtered ? "Bu filtr bo'yicha e'lon topilmadi" : "Hozircha e'lonlar yo'q", filtered ? 'search' : 'paw-print')
    } catch (err) {
        if (requestId !== petsRequestId) return
        grid.innerHTML = empty(escapeHtml(err.message), 'x')
    } finally {
        if (requestId === petsRequestId) grid.classList.remove('is-loading')
    }
}

// shahar yozilganda: yozish to'xtagach 0.4 soniyadan keyin qidiradi
function scheduleLoadPets(delay = 400) {
    clearTimeout(filterTimer)
    filterTimer = setTimeout(() => loadPets({ force: false }), delay)
}

function renderPetCard(pet, index = 0) {
    const s = speciesOf(pet)
    return `
        <article class="pet-card reveal" data-pet-id="${pet._id}" style="--i:${index % 6}">
            <div class="pet-card__media">
                ${petImage(pet, 'pet-card__img')}
                <span class="pet-card__species">${icon(s.icon)}${s.label}</span>
            </div>
            <div class="pet-card__body">
                <div class="pet-card__title">
                    <h3>${escapeHtml(pet.name)}</h3>
                    ${badge(pet.status)}
                </div>
                <div class="pet-card__meta">
                    <span>${icon('clock')}${ageText(pet.age)}</span>
                    <span>${icon('map-pin')}${escapeHtml(pet.city)}</span>
                </div>
            </div>
            <div class="pet-card__glare"></div>
        </article>`
}

async function openPet(id) {
    try {
        const pet = await api.getPet(id)
        const s = speciesOf(pet)

        let action = ''
        if (pet.status !== 'available') {
            action = `<p class="muted note">${icon('heart-handshake')}Bu hayvon allaqachon yangi uy topgan</p>`
        } else if (!state.user) {
            action = `<a href="#auth" class="btn btn--primary btn--block" data-close-modal>${icon('user')}Asrab olish uchun kiring</a>`
        } else if (state.user.role === 'adopter') {
            action = `
                <form id="adopt-form" class="form" data-pet-id="${pet._id}">
                    <label>Xabar (ixtiyoriy)
                        <textarea name="message" maxlength="500" rows="3" placeholder="O'zingiz haqingizda qisqacha yozing"></textarea>
                    </label>
                    <button type="submit" class="btn btn--primary btn--block">${icon('heart')}Asrab olmoqchiman</button>
                </form>`
        } else {
            action = `<p class="muted note">${icon('shield-check')}Asrab olish so'rovini faqat "Asrab oluvchi" yubora oladi.</p>`
        }

        $('#modal-body').innerHTML = `
            ${petImage(pet, 'pet-detail__img')}
            <div class="pet-detail__body">
                <div class="pet-card__title">
                    <h2>${escapeHtml(pet.name)}</h2>
                    ${badge(pet.status)}
                </div>
                <div class="pet-detail__facts">
                    <div class="fact">${icon(s.icon)}<div><span>Turi</span>${s.label}</div></div>
                    <div class="fact">${icon('clock')}<div><span>Yoshi</span>${ageText(pet.age)}</div></div>
                    <div class="fact">${icon('star')}<div><span>Zoti</span>${escapeHtml(pet.breed) || '—'}</div></div>
                    <div class="fact">${icon(pet.gender === 'female' ? 'venus' : 'mars')}<div><span>Jinsi</span>${GENDER[pet.gender] || '—'}</div></div>
                    <div class="fact">${icon('map-pin')}<div><span>Shahar</span>${escapeHtml(pet.city)}</div></div>
                    <div class="fact">${icon('house')}<div><span>Boqim uyi</span>${escapeHtml(pet.shelter?.name) || '—'}</div></div>
                </div>
                ${pet.description ? `<p class="pet-detail__desc">${escapeHtml(pet.description)}</p>` : ''}
                ${action}
            </div>`
        $('#modal').classList.remove('hidden')
        document.body.classList.add('modal-open')
    } catch (err) {
        handleError(err)
    }
}

function closeModal() {
    $('#modal').classList.add('hidden')
    $('#modal-body').innerHTML = ''
    document.body.classList.remove('modal-open')
}

async function submitAdopt(form) {
    const button = form.querySelector('button')
    button.disabled = true
    try {
        await api.adopt(form.dataset.petId, form.message.value.trim())
        closeModal()
        toast("So'rovingiz yuborildi! Boqim uyi javobini kuting")
    } catch (err) {
        handleError(err)
    } finally {
        button.disabled = false
    }
}

// ---------- Kirish / Ro'yxatdan o'tish ----------
function switchTab(tab) {
    document.querySelectorAll('.tab').forEach((el) => el.classList.toggle('tab--active', el.dataset.tab === tab))
    $('#login-form').classList.toggle('hidden', tab !== 'login')
    $('#register-form').classList.toggle('hidden', tab !== 'register')
}

async function submitAuth(form, action) {
    const button = form.querySelector('button[type="submit"]')
    button.disabled = true
    try {
        const data = Object.fromEntries(new FormData(form))
        const result = action === 'login' ? await api.login(data) : await api.register(data)

        auth.save(result.accessToken, result.user)
        state.user = result.user
        form.reset()
        toast(`Xush kelibsiz, ${result.user.name}!`)
        location.hash = isShelter() ? 'dashboard' : 'pets'
    } catch (err) {
        handleError(err)
    } finally {
        button.disabled = false
    }
}

// ---------- Fayl tanlash (o'zimizning chiroyli tugma) ----------
const MAX_PHOTO_SIZE = 5 * 1024 * 1024

function validateImage(file) {
    const okType = ['image/jpeg', 'image/png'].includes(file.type) && /\.(jpe?g|png)$/i.test(file.name)
    if (!okType) return 'Faqat .jpg yoki .png rasm yuklash mumkin'
    if (file.size > MAX_PHOTO_SIZE) return "Rasm hajmi 5MB dan oshmasligi kerak"
    return null
}

function shortName(name) {
    return name.length > 26 ? `${name.slice(0, 14)}…${name.slice(-9)}` : name
}

function updateFilePicker(input) {
    const holder = input.closest('[data-dropzone], .file-chip')
    if (!holder) return
    let file = input.files[0]

    if (file) {
        const error = validateImage(file)
        if (error) {
            toast(error, 'error')
            input.value = ''
            file = undefined
        }
    }

    const isDropzone = holder.matches('[data-dropzone]')
    holder.classList.toggle('has-file', !!file)
    holder.querySelector('[data-file-name]').textContent = file
        ? shortName(file.name)
        : (isDropzone ? 'Rasm tanlang' : 'Rasm tanlash')

    // oldindan ko'rish (data: URL, chunki helmet blob: ga ruxsat bermaydi)
    const preview = holder.querySelector('.dropzone__preview')
    if (!preview) return
    if (!file) {
        preview.removeAttribute('src')
        preview.classList.add('hidden')
        return
    }
    const reader = new FileReader()
    reader.onload = () => {
        preview.src = reader.result
        preview.classList.remove('hidden')
    }
    reader.readAsDataURL(file)
}

function setupDropzone(zone) {
    const input = zone.querySelector('input[type="file"]')

    ;['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (e) => {
        e.preventDefault()
        zone.classList.add('is-dragover')
    }))
    ;['dragleave', 'drop'].forEach((type) => zone.addEventListener(type, (e) => {
        e.preventDefault()
        zone.classList.remove('is-dragover')
    }))
    zone.addEventListener('drop', (e) => {
        const file = e.dataTransfer?.files?.[0]
        if (!file) return
        const transfer = new DataTransfer()
        transfer.items.add(file)
        input.files = transfer.files
        updateFilePicker(input)
    })

    // forma tozalanganda tanlangan rasm ham tozalansin
    zone.closest('form')?.addEventListener('reset', () => setTimeout(() => updateFilePicker(input)))
}

// ---------- Boqim uyi paneli ----------
function loadDashboard() {
    loadShelterRequests()
    loadMyPets()
}

async function submitPet(form) {
    const button = form.querySelector('button[type="submit"]')
    button.disabled = true
    try {
        // form.name formaning o'z nomini qaytaradi, shuning uchun form.elements ishlatamiz
        const f = form.elements
        const data = {
            name: f.name.value.trim(),
            species: f.species.value,
            age: Number(f.age.value),
            city: f.city.value.trim()
        }
        if (f.breed.value.trim()) data.breed = f.breed.value.trim()
        if (f.gender.value) data.gender = f.gender.value
        if (f.description.value.trim()) data.description = f.description.value.trim()

        const pet = await api.createPet(data)

        const file = f.photo.files[0]
        if (file) {
            try {
                await api.uploadPhoto(pet._id, file)
            } catch (err) {
                toast(`E'lon qo'shildi, lekin rasm yuklanmadi: ${err.message}`, 'error')
                form.reset()
                loadMyPets()
                return
            }
        }

        form.reset()
        toast("E'lon joylandi!")
        loadMyPets()
    } catch (err) {
        handleError(err)
    } finally {
        button.disabled = false
    }
}

async function loadMyPets() {
    const box = $('#my-pets')
    box.innerHTML = empty('Yuklanmoqda...', 'clock')
    try {
        const { pets } = await api.getPets()
        const mine = state.user.role === 'admin'
            ? pets
            : pets.filter((pet) => pet.shelter?._id === state.user.id)

        box.innerHTML = mine.length ? mine.map((pet) => `
            <div class="list-item">
                ${petImage(pet, 'list-item__thumb')}
                <div class="list-item__info">
                    <strong>${escapeHtml(pet.name)} ${badge(pet.status)}</strong>
                    <p>${icon(speciesOf(pet).icon)}${speciesOf(pet).label} · ${ageText(pet.age)}</p>
                    <p>${icon('map-pin')}${escapeHtml(pet.city)}</p>
                </div>
                <div class="upload-inline">
                    <label class="file-chip">
                        <input type="file" class="visually-hidden" accept=".jpg,.jpeg,.png,image/jpeg,image/png" data-file-for="${pet._id}">
                        ${icon('image-plus')}<span data-file-name>Rasm tanlash</span>
                    </label>
                    <button type="button" class="btn btn--primary btn--small" data-upload="${pet._id}">${icon('camera')}Yuklash</button>
                </div>
            </div>`).join('') : empty("Hali e'lon joylamadingiz")
    } catch (err) {
        box.innerHTML = empty(escapeHtml(err.message), 'x')
    }
}

async function uploadPetPhoto(petId, button) {
    const input = document.querySelector(`[data-file-for="${petId}"]`)
    const file = input?.files[0]
    if (!file) return toast('Avval rasm faylini tanlang', 'error')

    const original = button.innerHTML
    button.disabled = true
    button.textContent = 'Yuklanmoqda...'
    try {
        await api.uploadPhoto(petId, file)
        toast('Rasm yuklandi!')
        loadMyPets()
    } catch (err) {
        handleError(err)
        button.disabled = false
        button.innerHTML = original
    }
}

function renderRequest(adoption, withActions) {
    const pet = adoption.pet || {}
    const date = new Date(adoption.createdAt).toLocaleDateString('uz-UZ')
    const actions = withActions && adoption.status === 'pending'
        ? `<button type="button" class="btn btn--green btn--small" data-approve="${adoption._id}">${icon('check')}Tasdiqlash</button>`
        : ''

    return `
        <div class="list-item">
            ${petImage(pet, 'list-item__thumb')}
            <div class="list-item__info">
                <strong>${escapeHtml(pet.name || "O'chirilgan e'lon")} ${badge(adoption.status)}</strong>
                ${withActions
                    ? `<p>${icon('user')}${escapeHtml(adoption.adopter?.name)} · ${escapeHtml(adoption.adopter?.email)}</p>`
                    : `<p>${icon('map-pin')}${escapeHtml(pet.city)}</p>`}
                ${adoption.message ? `<p>${icon('message-circle')}${escapeHtml(adoption.message)}</p>` : ''}
                <p>${icon('calendar')}${date}</p>
            </div>
            <div class="list-item__actions">${actions}</div>
        </div>`
}

async function loadShelterRequests() {
    const box = $('#shelter-requests')
    box.innerHTML = empty('Yuklanmoqda...', 'clock')
    try {
        const { adoptions } = await api.getAdoptions()
        box.innerHTML = adoptions.length
            ? adoptions.map((a) => renderRequest(a, true)).join('')
            : empty("Hozircha so'rovlar yo'q", 'inbox')
    } catch (err) {
        box.innerHTML = empty(escapeHtml(err.message), 'x')
    }
}

async function approveRequest(id, button) {
    button.disabled = true
    try {
        const result = await api.approve(id)
        toast(result.emailSent
            ? "So'rov tasdiqlandi, asrab oluvchiga email yuborildi"
            : "So'rov tasdiqlandi, lekin email yuborilmadi", result.emailSent ? 'success' : 'error')
        loadDashboard()
    } catch (err) {
        handleError(err)
        button.disabled = false
    }
}

// ---------- Asrab oluvchi ----------
async function loadMyRequests() {
    const box = $('#my-requests')
    box.innerHTML = empty('Yuklanmoqda...', 'clock')
    try {
        const { adoptions } = await api.getAdoptions()
        box.innerHTML = adoptions.length
            ? adoptions.map((a) => renderRequest(a, false)).join('')
            : empty("Hali so'rov yubormadingiz. E'lonlarni ko'ring", 'inbox')
    } catch (err) {
        box.innerHTML = empty(escapeHtml(err.message), 'x')
    }
}

// ---------- Hodisalar ----------
document.addEventListener('DOMContentLoaded', () => {
    fillSpeciesSelects()

    document.querySelectorAll('[data-dropzone]').forEach(setupDropzone)
    document.addEventListener('change', (e) => {
        if (e.target.matches('input[type="file"]')) updateFilePicker(e.target)
    })

    $('#filter-form').addEventListener('submit', (e) => {
        e.preventDefault()
        clearTimeout(filterTimer)
        loadPets()
    })
    // jonli filtr: tur chipi bosilishi bilan darhol, shahar yozilganda biroz kutib
    $('#species-chips').addEventListener('click', (e) => {
        const chip = e.target.closest('.chip')
        if (!chip) return
        $('#filter-form').species.value = chip.dataset.species
        updateFilterUI()
        clearTimeout(filterTimer)
        loadPets({ force: false })
    })
    $('#filter-form input[name="city"]').addEventListener('input', () => {
        updateFilterUI()
        scheduleLoadPets()
    })
    $('[data-clear-city]').addEventListener('click', () => {
        const input = $('#filter-form').city
        input.value = ''
        input.focus()
        updateFilterUI()
        clearTimeout(filterTimer)
        loadPets({ force: false })
    })
    $('#filter-reset').addEventListener('click', () => {
        clearTimeout(filterTimer)
        $('#filter-form').reset()
        updateFilterUI()
        loadPets()
    })
    // "/" klavishi: qidiruvga tezkor o'tish (matn yozilmayotgan bo'lsa)
    document.addEventListener('keydown', (e) => {
        if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
        if (document.activeElement?.closest?.('input, textarea, select, [contenteditable]')) return
        if ($('#view-pets').classList.contains('hidden')) return
        e.preventDefault()
        const input = $('#filter-form').city
        input.scrollIntoView({ block: 'center', behavior: 'smooth' })
        input.focus({ preventScroll: true })
    })

    $('#pets-grid').addEventListener('click', (e) => {
        const card = e.target.closest('[data-pet-id]')
        if (card) openPet(card.dataset.petId)
    })

    $('#modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal' || e.target.closest('.modal__close') || e.target.closest('[data-close-modal]')) {
            closeModal()
        }
    })
    $('#modal').addEventListener('submit', (e) => {
        if (e.target.id === 'adopt-form') {
            e.preventDefault()
            submitAdopt(e.target)
        }
    })
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal()
    })

    document.querySelectorAll('.tab').forEach((tab) => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab))
    })
    $('#login-form').addEventListener('submit', (e) => {
        e.preventDefault()
        submitAuth(e.target, 'login')
    })
    $('#register-form').addEventListener('submit', (e) => {
        e.preventDefault()
        submitAuth(e.target, 'register')
    })

    // "Ro'yxatdan o'tish" / "Boqim uyi bo'lish": kerakli tab va rol tanlangan holda ochiladi
    document.addEventListener('click', (e) => {
        const link = e.target.closest('[data-auth-tab]')
        if (!link) return
        if (state.user) {
            e.preventDefault()
            if (isShelter()) {
                location.hash = 'dashboard'
            } else {
                toast('Siz allaqachon tizimga kirgansiz')
            }
            return
        }
        switchTab(link.dataset.authTab)
        if (link.dataset.role) {
            const radio = document.querySelector(`#register-form input[name="role"][value="${link.dataset.role}"]`)
            if (radio) radio.checked = true
        }
    })

    // shu sahifaning o'ziga olib boradigan link bosilsa, tepaga qaytamiz
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]')
        if (link && !link.dataset.authTab && link.getAttribute('href') === location.hash) {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    })

    $('#nav').addEventListener('click', (e) => {
        if (e.target.closest('#logout-btn')) {
            logout()
            toast('Tizimdan chiqdingiz')
        }
    })

    $('#pet-form').addEventListener('submit', (e) => {
        e.preventDefault()
        submitPet(e.target)
    })
    $('#my-pets').addEventListener('click', (e) => {
        const button = e.target.closest('[data-upload]')
        if (button) uploadPetPhoto(button.dataset.upload, button)
    })
    $('#shelter-requests').addEventListener('click', (e) => {
        const button = e.target.closest('[data-approve]')
        if (button) approveRequest(button.dataset.approve, button)
    })

    window.addEventListener('hashchange', router)
    router()
})
