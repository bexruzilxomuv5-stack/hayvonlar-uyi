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
