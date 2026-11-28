import { nextTick } from 'vue'

// All GSAP work lives here and is loaded lazily after hydration.
// Nothing runs when the visitor prefers reduced motion.

type Cleanup = () => void
let flipMod: any = null

export async function initMotion(opts: { onLoaderDone: () => void; setProgress: (n: number) => void; setActive: (id: string) => void }): Promise<Cleanup> {
  const [{ gsap }, { ScrollTrigger }, { SplitText }, { ScrambleTextPlugin }, { Flip }, lenisMod] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
    import('gsap/ScrambleTextPlugin'),
    import('gsap/Flip'),
    import('lenis'),
  ])
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Flip)
  flipMod = Flip
  const Lenis = (lenisMod as any).default

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const root = document.documentElement
  const cleanups: Cleanup[] = []
  let lenis: any = null

  /* ---------- smooth scrolling (desktop pointers only) ---------- */
  if (fine) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 })
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis.on('scroll', ScrollTrigger.update)
    cleanups.push(() => { gsap.ticker.remove(tick); lenis.destroy() })
  }
  const scrollToTarget = (target: string | number | HTMLElement, offset = 0) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) })
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
    else {
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: 'smooth' })
    }
  }
  const onAnchor = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')!
    if (id === '#') return
    const el = id === '#top' ? null : document.querySelector<HTMLElement>(id)
    e.preventDefault()
    if (id === '#top') scrollToTarget(0)
    else if (el) { scrollToTarget(el, -10); history.replaceState(null, '', id) }
  }
  document.addEventListener('click', onAnchor)
  cleanups.push(() => document.removeEventListener('click', onAnchor))

  const ctx = gsap.context(() => {
    const mm = gsap.matchMedia()

    mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, (c) => {
      const desk = !!c.conditions?.desk

      /* =========================================================
         1. LOADER  ->  curtain lift  ->  hero choreography
         ========================================================= */
      const counter = document.querySelector<HTMLElement>('[data-loader-count]')
      const loader = document.querySelector<HTMLElement>('.loader')
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })

      const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]')
      if (heroTitle) {
        if (desk) {
          const split = SplitText.create(heroTitle, { type: 'chars,lines', mask: 'lines', charsClass: 'ch' })
          intro.from(split.chars, { yPercent: 125, rotate: 12, skewY: 8, duration: 1.1, stagger: { each: 0.04, from: 'start' } }, 0.15)
        } else {
          intro.from(heroTitle, { yPercent: 40, opacity: 0, duration: 0.8 }, 0.1)
        }
      }
      // every hero card flips up from below in 3D, staggered
      intro.from('.hero-grid > .card', {
        y: desk ? 120 : 40, opacity: 0, rotateX: desk ? -22 : 0, scale: desk ? 0.9 : 1,
        transformPerspective: 1100, transformOrigin: '50% 100%', duration: desk ? 1.3 : 0.7,
        stagger: { each: desk ? 0.09 : 0.06, from: 'start' },
      }, 0)
      intro.from('.c-photo img', { scale: 1.5, duration: 2, ease: 'expo.out' }, 0.1)
      intro.from('.eyebrow', { clipPath: 'inset(0 100% 0 0)', duration: 0.9 }, 0.5)
      intro.from('.c-intro .lead, .c-intro .actions > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.6)
      intro.from('.phone-art', { y: 60, rotate: -18, scale: 0.6, duration: 1.4, ease: 'elastic.out(1,0.6)' }, 0.7)
      intro.from('.chips li', { scale: 0.4, opacity: 0, duration: 0.6, stagger: 0.04, ease: 'back.out(2)' }, 0.9)
      intro.from('.status-bar, .pill-nav', { opacity: 0, y: (i: number) => (i === 0 ? -30 : 40), duration: 0.9 }, 0.5)
      intro.from('.marquee', { opacity: 0, y: 30, duration: 0.9 }, 1.0)

      const box = { v: 0 }
      const run = gsap.timeline({ onComplete: () => opts.onLoaderDone() })
      run.to(box, {
        v: 100, duration: desk ? 1.2 : 0.7, ease: 'power2.inOut',
        onUpdate: () => { if (counter) counter.textContent = String(Math.round(box.v)).padStart(3, '0') },
      })
      if (loader) {
        run.to('.loader-mark', { scale: 1.25, rotate: 8, duration: 0.3, ease: 'back.out(3)' })
        run.to('.loader-line', { opacity: 0, y: -10, duration: 0.25 }, '<')
        run.to('.loader-mark', { scale: 0, rotate: -90, duration: 0.35, ease: 'power3.in' })
        run.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.95, ease: 'expo.inOut' }, '-=0.1')
      }
      run.add(() => intro.play(), '-=0.7')

      /* ---------- scroll progress + active nav ---------- */
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => opts.setProgress(s.progress * 100) })
      document.querySelectorAll<HTMLElement>('main section[id]').forEach((sec) => {
        ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) opts.setActive(sec.id) } })
      })

      /* =========================================================
         2. SECTION TITLES: masked word rise + highlighter wipe
         ========================================================= */
      document.querySelectorAll<HTMLElement>('[data-split-title]').forEach((el) => {
        const hl = el.querySelector<HTMLElement>('.hl')
        const st = { trigger: el, start: 'top 85%', once: true }
        if (desk) {
          const s = SplitText.create(el, { type: 'words,lines', mask: 'lines' })
          gsap.from(s.words, { yPercent: 120, rotate: 5, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: st })
        } else {
          gsap.from(el, { y: 28, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: st })
        }
        if (hl) {
          const base = getComputedStyle(el).color
          gsap.fromTo(hl, { backgroundSize: '0% 100%', color: base }, {
            backgroundSize: '100% 100%', color: '#141413', duration: 0.9, ease: 'power3.inOut', delay: 0.55,
            scrollTrigger: st, onComplete: () => { hl.style.removeProperty('color') },
          })
        }
      })

      /* ---------- about statement: words light up on scroll ---------- */
      const stmt = document.querySelector<HTMLElement>('[data-statement]')
      if (stmt && desk) {
        const s = SplitText.create(stmt, { type: 'words' })
        gsap.fromTo(s.words, { opacity: 0.14, yPercent: 30 }, {
          opacity: 1, yPercent: 0, stagger: 0.15, ease: 'none',
          scrollTrigger: { trigger: stmt, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
        })
      }

      /* =========================================================
         3. CARDS: 3D flip-in reveals, chips pop, digits scramble
         ========================================================= */
      // each section gets its own entrance so the page never repeats itself
      const reveals: Record<string, { from: gsap.TweenVars; to?: gsap.TweenVars; stagger?: gsap.StaggerVars | number }> = {
        blur:   { from: { opacity: 0, y: 50, scale: 0.97, filter: 'blur(14px)' }, to: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.3, ease: 'power3.out' }, stagger: 0.16 },
        cascade: { from: { opacity: 0, y: 70, scale: 0.9 }, to: { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.5)' }, stagger: 0.13 },
        wipe:   { from: { clipPath: 'inset(0 100% 0 0 round 28px)', opacity: 1 }, to: { clipPath: 'inset(0 0% 0 0 round 28px)', duration: 1.3, ease: 'expo.inOut' } },
        left:   { from: { x: -90, opacity: 0 }, to: { x: 0, opacity: 1, duration: 1.1, ease: 'expo.out' } },
        right:  { from: { x: 90, opacity: 0 }, to: { x: 0, opacity: 1, duration: 1.1, ease: 'expo.out' } },
        rise:   { from: { y: 70, scale: 0.8, opacity: 0 }, to: { y: 0, scale: 1, duration: 1.1, ease: 'back.out(1.6)' } },
        pop:    { from: { scale: 0.4, rotate: -10, opacity: 0, transformOrigin: '50% 60%' }, to: { scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.8)' }, stagger: { each: 0.12, from: 'center' } },
        wipeup: { from: { clipPath: 'inset(100% 0 0 0 round 28px)', opacity: 1 }, to: { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.2, ease: 'expo.inOut' }, stagger: 0.18 },
        flipy:  { from: { rotateY: -100, opacity: 0, transformPerspective: 900, transformOrigin: '0% 50%' }, to: { rotateY: 0, duration: 1.2, ease: 'expo.out' } },
      }
      Object.keys(reveals).forEach((kind) => {
        const r = reveals[kind]
        // start hidden (the loader covers this), so nothing flashes before it animates in
        gsap.set(`[data-reveal="${kind}"]`, desk ? r.from : { y: 24, opacity: 0 })
        ScrollTrigger.batch(`[data-reveal="${kind}"]`, {
          start: 'top 92%', end: 'max', once: true,
          onEnter: (els) => {
            if (desk) gsap.to(els, { opacity: 1, ...r.to, stagger: r.stagger ?? 0.1, clearProps: 'transform,opacity,clipPath,filter' })
            else gsap.to(els, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity' })
            els.forEach((el) => {
              const e = el as HTMLElement
              const icon = e.querySelector('.sk-ico')
              if (icon && desk) gsap.from(icon, { rotate: -90, scale: 0.3, duration: 0.8, ease: 'back.out(2)', delay: 0.25, clearProps: 'all' })
              const bullets = e.querySelectorAll('.points li')
              if (bullets.length && desk) gsap.from(bullets, { x: -30, opacity: 0, duration: 0.7, stagger: 0.12, delay: 0.7, ease: 'power3.out', clearProps: 'all' })
              const chips = e.querySelectorAll('.chips li, .checks li')
              if (chips.length && desk) gsap.from(chips, { scale: 0.5, opacity: 0, y: 14, duration: 0.6, ease: 'back.out(2)', stagger: 0.035, delay: kind === 'cascade' ? 0.5 : 0.6, clearProps: 'all' })
            })
          },
        })
      })

      document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
        const text = el.textContent || ''
        ScrollTrigger.create({
          trigger: el, start: 'top 95%', once: true,
          onEnter: () => gsap.to(el, { duration: desk ? 1.1 : 0.7, scrambleText: { text, chars: 'upperCase', speed: 0.7, revealDelay: 0.15 } }),
        })
      })
      document.querySelectorAll<HTMLElement>('[data-digits]').forEach((el) => {
        const text = el.textContent || ''
        ScrollTrigger.create({
          trigger: el, start: 'top 92%', once: true,
          onEnter: () => gsap.to(el, { duration: 1.2, scrambleText: { text, chars: '0123456789', speed: 0.5, revealDelay: 0.2 } }),
        })
      })
      if (fine) {
        document.querySelectorAll<HTMLElement>('[data-scramble-hover]').forEach((el) => {
          const text = el.textContent || ''
          const on = () => gsap.to(el, { duration: 0.5, scrambleText: { text, chars: 'upperAndLowerCase', speed: 0.9 }, overwrite: true })
          el.addEventListener('mouseenter', on)
          el.addEventListener('focus', on)
        })
      }

      /* ---------- counters ---------- */
      document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const o = { v: 0 }
        ScrollTrigger.create({
          trigger: el, start: 'top 92%', once: true,
          onEnter: () => gsap.fromTo(o, { v: 0 }, { v: end, duration: 2, delay: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v) + '+' } }),
        })
      })

      /* =========================================================
         4. PARALLAX + FLOATING
         ========================================================= */
      if (desk) {
        gsap.to('.phone-art', { y: -16, rotate: 3, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.5 })
        gsap.to('.hero-title', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to('.c-phone', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      }

      /* =========================================================
         5. MARQUEES: speed + skew follow scroll velocity, rows run opposite ways
         ========================================================= */
      const rows = gsap.utils.toArray<HTMLElement>('.marquee-track')
      if (rows.length) {
        root.classList.add('js-marquee')
        const tweens = rows.map((r, i) => gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 34, ease: 'none', repeat: -1 }))
        const skewers = rows.map((r) => gsap.quickTo(r, 'skewX', { duration: 0.4, ease: 'power3.out' }))
        const rates = tweens.map((t) => gsap.quickTo(t, 'timeScale', { duration: 0.5, ease: 'power3.out' }))
        let settle: gsap.core.Tween | null = null
        ScrollTrigger.create({
          start: 0, end: 'max',
          onUpdate: (s) => {
            const v = s.getVelocity()
            const dir = s.direction
            skewers.forEach((fn) => fn(gsap.utils.clamp(-14, 14, -v / 90)))
            rates.forEach((fn) => fn(dir * (1 + Math.min(Math.abs(v) / 180, 9))))
            settle?.kill()
            settle = gsap.delayedCall(0.12, () => { skewers.forEach((fn) => fn(0)); rates.forEach((fn) => fn(1)) })
          },
        })
        cleanups.push(() => root.classList.remove('js-marquee'))
      }

      /* =========================================================
         6. MAJOR APPS: stacking deck. Each card slides over the last,
            which scales back and dims; content builds in on arrival.
         ========================================================= */
      if (desk) {
        const cards = gsap.utils.toArray<HTMLElement>('.app-card')
        const end = document.querySelector<HTMLElement>('.app-end')
        cards.forEach((card, i) => {
          const next = cards[i + 1] || end
          if (next) {
            gsap.to(card, {
              scale: 0.92, '--dim': 0.6, ease: 'none',
              scrollTrigger: { trigger: next, start: 'top 88%', end: () => 'top ' + (84 + (i + 1) * 16 + 40) + 'px', scrub: true },
            })
          }
          const vis = card.querySelector('.app-vis')
          const b = card.querySelector('.app-vis b')
          const parts = card.querySelectorAll('.label, h3, .app-text, .chips li, .store > *')
          const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 78%', once: true } })
          tl.from(vis, { clipPath: 'inset(0 100% 0 0 round 20px)', duration: 0.9, ease: 'expo.out' })
            .from(b, { yPercent: 80, rotate: -14, scale: 0.6, opacity: 0, duration: 1, ease: 'expo.out' }, 0.15)
            .from(parts, { y: 28, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out' }, 0.2)
          gsap.fromTo(b, { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      }
    })

    /* =========================================================
       7. POINTER FX (fine pointers): magnet, 3D tilt, spotlight, cursor
       ========================================================= */
    if (fine) {
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,0.5)' })
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,0.5)' })
        el.addEventListener('mousemove', (e: MouseEvent) => {
          const r = el.getBoundingClientRect()
          xTo((e.clientX - (r.left + r.width / 2)) * 0.35)
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35)
        })
        el.addEventListener('mouseleave', () => { xTo(0); yTo(0) })
      })

      // cards: soft 3D tilt toward the pointer + a yellow spotlight that follows it
      document.querySelectorAll<HTMLElement>('.hero-grid > .card, .sk, .job, .app-card, .c-stmt, .c-resume, .c-form, .c-info').forEach((card) => {
        card.classList.add('spot')
        const rx = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3.out' })
        const ry = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3.out' })
        const tiltOK = !card.matches('.app-card, .c-form')
        card.addEventListener('mousemove', (e: MouseEvent) => {
          const r = card.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
          card.style.setProperty('--mx', px * 100 + '%')
          card.style.setProperty('--my', py * 100 + '%')
          if (tiltOK && !card.closest('.is-pinned')) {
            gsap.set(card, { transformPerspective: 900 })
            ry((px - 0.5) * 8)
            rx(-(py - 0.5) * 8)
          }
        })
        card.addEventListener('mouseleave', () => { if (tiltOK) { rx(0); ry(0) } })
      })

      const dot = document.querySelector<HTMLElement>('.cursor-dot')
      const ring = document.querySelector<HTMLElement>('.cursor-ring')
      if (dot && ring) {
        root.classList.add('has-cursor')
        const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 })
        const rx = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3.out' })
        const move = (e: MouseEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); root.classList.add('cursor-on') }
        const over = (e: MouseEvent) => {
          const t = e.target as HTMLElement
          ring.classList.toggle('is-hot', !!t.closest('a, button, [role="button"], summary, label'))
          root.classList.toggle('cursor-text', !!t.closest('input, textarea'))
        }
        const out = () => root.classList.remove('cursor-on')
        window.addEventListener('mousemove', move, { passive: true })
        document.addEventListener('mouseover', over)
        document.documentElement.addEventListener('mouseleave', out)
        cleanups.push(() => {
          window.removeEventListener('mousemove', move)
          document.removeEventListener('mouseover', over)
          document.documentElement.removeEventListener('mouseleave', out)
          root.classList.remove('has-cursor', 'cursor-on', 'cursor-text')
        })
      }
    }

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    cleanups.push(() => window.removeEventListener('load', refresh))
  })

  return () => { cleanups.forEach((f) => f()); ctx.revert() }
}

/** Animates a layout change (e.g. a card growing) with GSAP Flip. Falls back to an instant change. */
export function flipToggle(targets: Element[], change: () => void | Promise<void>) {
  if (!flipMod || matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return }
  const state = flipMod.getState(targets)
  Promise.resolve(change()).then(() => nextTick(() => {
    flipMod.from(state, { duration: 0.6, ease: 'expo.inOut', absolute: false, nested: true })
  }))
}
