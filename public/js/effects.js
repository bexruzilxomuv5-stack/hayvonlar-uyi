// Vizual effektlar: 3D sahna, maxsus kursor, scroll animatsiyalari, 3D kartochkalar
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(pointer: fine)').matches
const body = document.body

// ---------- Scroll: progress chizig'i, header, parallaks ----------
const progress = document.getElementById('progress')
const header = document.getElementById('header')
const parallaxEls = [...document.querySelectorAll('[data-parallax]')]
const petsView = document.getElementById('view-pets')

// scroll hodisasi sekundiga 100+ marta kelishi mumkin: ishni kadrga bir marta bajaramiz
let scrollQueued = false
function queueScroll() {
    if (scrollQueued) return
    scrollQueued = true
    requestAnimationFrame(() => {
        scrollQueued = false
        onScroll()
    })
}

function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`
    header.classList.toggle('header--scrolled', scrollY > 40 || petsView.classList.contains('hidden'))

    if (!reduceMotion) {
        parallaxEls.forEach((el) => {
            el.style.transform = `translateY(${scrollY * Number(el.dataset.parallax)}px)`
        })
    }
}
addEventListener('scroll', queueScroll, { passive: true })
addEventListener('hashchange', () => requestAnimationFrame(onScroll))
onScroll()

// ---------- Scroll bilan paydo bo'lish (reveal) ----------
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
        }
    })
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })

function observeReveals() {
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => revealObserver.observe(el))
}
observeReveals()
// kartochkalar keyinroq (fetch'dan so'ng) qo'shiladi, ularni ham kuzatamiz
new MutationObserver(observeReveals).observe(document.querySelector('main'), { childList: true, subtree: true })

// ---------- Silliq scroll tugmalari ----------
document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-scroll-to]')
    if (!trigger) return
    e.preventDefault()
    const scroll = () => document.getElementById(trigger.dataset.scrollTo)
        ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })

    // boshqa sahifada bo'lsak (masalan, panelda), avval bosh sahifaga o'tamiz
    if (petsView.classList.contains('hidden')) {
        location.hash = 'pets'
        setTimeout(scroll, 400)
    } else {
        scroll()
    }
})

// ---------- Maxsus kursor ----------
if (finePointer && !reduceMotion) {
    const dot = document.getElementById('cursor-dot')
    const ring = document.getElementById('cursor-ring')
    const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
    const ringPos = { ...mouse }
    let visible = false
    let running = false

    addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return
        mouse.x = e.clientX
        mouse.y = e.clientY
        dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`
        if (!running) {
            running = true
            requestAnimationFrame(loop)
        }
        if (!visible) {
            visible = true
            body.classList.add('has-cursor')
        }
    })
    document.addEventListener('pointerleave', () => {
        visible = false
        body.classList.remove('has-cursor')
    })
    addEventListener('pointerdown', () => body.classList.add('cursor-down'))
    addEventListener('pointerup', () => body.classList.remove('cursor-down'))

    document.addEventListener('pointerover', (e) => {
        const onCard = e.target.closest('[data-pet-id]')
        const onInteractive = e.target.closest('a, button, select, label, input, textarea, [data-scroll-to]')
        body.classList.toggle('cursor-view', !!onCard)
        body.classList.toggle('cursor-hover', !onCard && !!onInteractive)
    })

    // halqa sichqonchaga yetib olgach, sikl to'xtaydi (bo'sh turganda protsessorni band qilmaydi)
    function loop() {
        const dx = mouse.x - ringPos.x
        const dy = mouse.y - ringPos.y
        ringPos.x += dx * 0.18
        ringPos.y += dy * 0.18
        ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px)`
        if (Math.abs(dx) + Math.abs(dy) > 0.3) {
            requestAnimationFrame(loop)
        } else {
            running = false
        }
    }
}

// ---------- Magnit tugmalar ----------
if (finePointer && !reduceMotion) {
    let lastEvent = null
    let queued = false

    // o'lchamlarni har harakatda emas, kadrga bir marta hisoblaymiz
    function updateMagnets() {
        queued = false
        const e = lastEvent
        document.querySelectorAll('.magnetic').forEach((btn) => {
            const rect = btn.getBoundingClientRect()
            const cx = rect.left + rect.width / 2
            const cy = rect.top + rect.height / 2
            const dx = e.clientX - cx
            const dy = e.clientY - cy
            const inside = Math.abs(dx) < rect.width / 2 + 30 && Math.abs(dy) < rect.height / 2 + 30
            const next = inside ? `translate(${dx * 0.25}px, ${dy * 0.35}px)` : ''
            if (btn.style.transform !== next) btn.style.transform = next
        })
    }

    document.addEventListener('pointermove', (e) => {
        lastEvent = e
        if (!queued) {
            queued = true
            requestAnimationFrame(updateMagnets)
        }
    })
}

// ---------- 3D egiladigan kartochkalar ----------
if (finePointer && !reduceMotion) {
    const grid = document.getElementById('pets-grid')

    grid.addEventListener('pointermove', (e) => {
        const card = e.target.closest('.pet-card')
        if (!card) return
        const rect = card.getBoundingClientRect()
        const px = (e.clientX - rect.left) / rect.width
        const py = (e.clientY - rect.top) / rect.height
        card.classList.add('is-tilting')
        card.style.setProperty('--ry', `${(px - 0.5) * 16}deg`)
        card.style.setProperty('--rx', `${(0.5 - py) * 14}deg`)
        card.style.setProperty('--mx', `${px * 100}%`)
        card.style.setProperty('--my', `${py * 100}%`)
    })

    grid.addEventListener('pointerout', (e) => {
        const card = e.target.closest('.pet-card')
        if (!card || card.contains(e.relatedTarget)) return
        card.classList.remove('is-tilting')
        card.style.setProperty('--rx', '0deg')
        card.style.setProperty('--ry', '0deg')
    })
}

// ---------- 3D sahna (Three.js) ----------
initHero3D()

async function initHero3D() {
    const canvas = document.getElementById('hero-canvas')
    if (!canvas) return

    let THREE
    try {
        THREE = await import('/vendor/three/three.module.js')
    } catch {
        console.warn("3D kutubxona yuklanmadi, oddiy bezak ko'rsatiladi")
        return
    }

    let renderer
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
        // brauzerda WebGL o'chiq (masalan, "graphics acceleration" o'chirilgan): oddiy bezak qoladi
        console.warn("WebGL ishlamayapti, 3D o'rniga oddiy bezak ko'rsatiladi")
        return
    }
    // katta ekranda 2x sifat juda og'ir (1920px ekranda 3840x2160 chizish): 1.5 dan oshirmaymiz
    let pixelRatio = Math.min(devicePixelRatio, 1.5)
    renderer.setPixelRatio(pixelRatio)
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0, 13)

    // Yorug'lik
    scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(5, 7, 9)
    scene.add(key)
    const pinkLight = new THREE.PointLight(0xff5f8f, 60, 40)
    pinkLight.position.set(-7, -3, 5)
    scene.add(pinkLight)
    const violetLight = new THREE.PointLight(0x8b5cf6, 60, 40)
    violetLight.position.set(7, -4, 3)
    scene.add(violetLight)

    const glossy = (color) => new THREE.MeshPhysicalMaterial({
        color, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12
    })

    const root = new THREE.Group()
    scene.add(root)

    // 3D panja
    const paw = new THREE.Group()
    const pawMat = glossy(0xff7a3d)
    const pad = new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 64), pawMat)
    pad.scale.set(1.3, 1.05, 0.62)
    pad.position.y = -0.65
    paw.add(pad)
    const toeGeo = new THREE.SphereGeometry(0.52, 48, 48)
    ;[[-1.42, 0.72, 0.35], [-0.52, 1.5, 0.12], [0.52, 1.5, -0.12], [1.42, 0.72, -0.35]].forEach(([x, y, rz]) => {
        const toe = new THREE.Mesh(toeGeo, pawMat)
        toe.position.set(x, y, 0)
        toe.scale.set(0.95, 1.2, 0.62)
        toe.rotation.z = rz
        paw.add(toe)
    })
    root.add(paw)

    // Ip koptok (torus knot)
    const yarn = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62, 0.2, 160, 24, 2, 3), glossy(0xff5f8f))
    root.add(yarn)

    // Suyak
    const bone = new THREE.Group()
    const boneMat = glossy(0xf7efe8)
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.7, 32), boneMat)
    shaft.rotation.z = Math.PI / 2
    bone.add(shaft)
    ;[[-0.85, 0.2], [-0.85, -0.2], [0.85, 0.2], [0.85, -0.2]].forEach(([x, y]) => {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 32), boneMat)
        knob.position.set(x, y, 0)
        bone.add(knob)
    })
    root.add(bone)

    // Kristall va halqa
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0),
        new THREE.MeshPhysicalMaterial({ color: 0x8b5cf6, roughness: 0.15, metalness: 0.2, flatShading: true, clearcoat: 1 }))
    root.add(gem)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 32, 80), glossy(0xffb347))
    root.add(ring)

    // Mayda yaltiroq sharchalar
    const sparkles = []
    const sparkleGeo = new THREE.SphereGeometry(1, 24, 24)
    const sparkleColors = [0xff7a3d, 0xff5f8f, 0x8b5cf6, 0xffb347, 0xffffff]
    for (let i = 0; i < 16; i++) {
        const s = new THREE.Mesh(sparkleGeo, glossy(sparkleColors[i % sparkleColors.length]))
        const size = 0.06 + Math.random() * 0.14
        s.scale.setScalar(size)
        s.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6 - 1)
        s.userData = { base: s.position.clone(), speed: 0.4 + Math.random() * 0.8, phase: Math.random() * Math.PI * 2 }
        root.add(s)
        sparkles.push(s)
    }

    // Joylashuv: ekran o'lchamiga qarab
    const layout = { pawX: 3.8, pawY: 0.2, pawScale: 1, spread: 1 }
    function resize() {
        const w = canvas.clientWidth
        const h = canvas.clientHeight
        if (!w || !h) return
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()

        // kameradan ko'rinadigan maydonning yarim kengligi (z = 0 da)
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
        const halfW = halfH * camera.aspect

        if (camera.aspect < 0.9) {
            // telefon: panja tepada, markazda
            Object.assign(layout, { pawX: halfW * 0.4, pawY: halfH - 1.45, pawScale: 0.42, spread: 0.32 })
        } else if (camera.aspect < 1.55) {
            // planshet / tor oyna: panja o'ng tepada, kichikroq
            Object.assign(layout, { pawX: halfW - 2, pawY: 2.1, pawScale: 0.7, spread: 0.6 })
        } else {
            // keng ekran: panja o'ng tomonda
            Object.assign(layout, { pawX: Math.min(halfW * 0.55, 4.8), pawY: 0.2, pawScale: 1, spread: 1 })
        }

        // telefonda matn o'qilishi uchun ba'zi shakllarni yashiramiz
        const compact = camera.aspect < 0.9
        bone.visible = !compact
        ring.visible = !compact
    }
    new ResizeObserver(resize).observe(canvas)
    resize()

    // Sichqoncha
    const pointer = { x: 0, y: 0 }
    const smooth = { x: 0, y: 0 }
    addEventListener('pointermove', (e) => {
        pointer.x = (e.clientX / innerWidth) * 2 - 1
        pointer.y = (e.clientY / innerHeight) * 2 - 1
    })

    // Ko'rinmaganda to'xtatib turamiz (tejash uchun)
    let inView = true
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting }).observe(canvas)

    const start = performance.now()

    function frame() {
        const t = (performance.now() - start) / 1000
        smooth.x += (pointer.x - smooth.x) * 0.05
        smooth.y += (pointer.y - smooth.y) * 0.05
        const scroll = Math.min(scrollY / innerHeight, 1.2)
        const sp = layout.spread

        paw.position.set(layout.pawX, layout.pawY + Math.sin(t * 1.1) * 0.18, 0)
        paw.scale.setScalar(layout.pawScale * (1 - scroll * 0.25))
        paw.rotation.y = Math.sin(t * 0.6) * 0.35 + smooth.x * 0.55 + scroll * 1.6
        paw.rotation.x = -0.15 + smooth.y * 0.35
        paw.rotation.z = Math.sin(t * 0.8) * 0.06

        yarn.position.set(layout.pawX - 3.2 * sp, layout.pawY + 2.2 * sp + Math.sin(t * 1.4) * 0.25, -1)
        yarn.rotation.set(t * 0.4, t * 0.6, 0)

        bone.position.set(layout.pawX + 1.6 * sp, layout.pawY - 2.6 * sp + Math.cos(t * 1.2) * 0.2, 0.6)
        bone.rotation.set(Math.sin(t * 0.7) * 0.4, t * 0.5, 0.5 + Math.sin(t) * 0.2)

        gem.position.set(layout.pawX + 2.6 * sp, layout.pawY + 2.1 * sp + Math.sin(t * 1.7) * 0.2, -0.5)
        gem.rotation.set(t * 0.8, t * 0.5, 0)

        ring.position.set(layout.pawX - 2.6 * sp, layout.pawY - 2.2 * sp + Math.cos(t * 1.3) * 0.22, 0.3)
        ring.rotation.set(t * 0.6, Math.sin(t * 0.5), t * 0.3)

        sparkles.forEach((s) => {
            const { base, speed, phase } = s.userData
            s.position.y = base.y + Math.sin(t * speed + phase) * 0.4
            s.position.x = base.x + Math.cos(t * speed * 0.7 + phase) * 0.3
        })

        root.rotation.y = smooth.x * 0.12
        root.rotation.x = smooth.y * 0.08
        root.position.y = scroll * 2.4

        renderer.render(scene, camera)
        // birinchi kadr chizildi: oddiy bezakni yashirib, 3D'ni ko'rsatamiz
        if (!canvas.classList.contains('is-ready')) {
            canvas.classList.add('is-ready')
            canvas.closest('.hero')?.classList.add('hero--3d')
        }
    }

    if (reduceMotion) {
        frame()
        return
    }

    // Kompyuter sekin bo'lsa, sifatni avtomatik pasaytiramiz:
    // dastlabki 90 kadrning o'rtacha vaqti 22ms dan oshsa (≈45 FPS dan past), piksel zichligini 1 ga tushiramiz
    let samples = 0
    let total = 0
    let last = 0

    renderer.setAnimationLoop((now) => {
        if (!inView || petsView.classList.contains('hidden') || document.hidden) {
            last = 0
            return
        }
        frame()

        if (last && samples < 90 && pixelRatio > 1) {
            total += now - last
            samples++
            if (samples === 90 && total / samples > 22) {
                pixelRatio = 1
                renderer.setPixelRatio(pixelRatio)
                resize()
            }
        }
        last = now
    })
}
