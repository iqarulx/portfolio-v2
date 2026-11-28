<script setup lang="ts">
import { EMAIL, nav, heroChips, marquee, stats, aboutLine, skills, jobs, apps, socials } from '~/data/content'
import { flipToggle } from '~/utils/motion'

const marqueeRev = [...marquee].reverse()

/* ---------- toolbox chips: 3 rows per page ---------- */
const chipView = ref<HTMLElement | null>(null)
const chipPage = ref(0)
const chipPages = ref(1)
const chipStep = () => {
  const el = chipView.value
  return el ? el.clientHeight + parseFloat(getComputedStyle(el).getPropertyValue('--cgap') || '10') : 0
}
function measureChips() {
  const el = chipView.value
  if (!el) return
  const step = chipStep()
  chipPages.value = Math.max(1, Math.round((el.scrollHeight + 10) / step))
  chipPage.value = Math.min(chipPage.value, chipPages.value - 1)
}
function goChips(d: number) {
  const el = chipView.value
  if (!el) return
  const next = Math.min(chipPages.value - 1, Math.max(0, chipPage.value + d))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollTo({ top: next * chipStep(), behavior: reduce ? 'auto' : 'smooth' })
  chipPage.value = next
}
function onChipScroll() {
  const el = chipView.value
  if (el) chipPage.value = Math.round(el.scrollTop / chipStep())
}
let chipRO: ResizeObserver | null = null

/* ---------- theme ---------- */
const theme = ref<'dark' | 'light'>('dark')
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem('theme', theme.value) } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.value === 'dark' ? '#121211' : '#E9E3D6')
}

/* ---------- clock (IST) ---------- */
const clock = ref('--:--:--')
let clockTimer: ReturnType<typeof setInterval>
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
const tick = () => { clock.value = fmt.format(new Date()) }

/* ---------- visitors ---------- */
const visitors = useState<number | null>('visitors', () => null)
const { data: vc } = useFetch<{ count: number }>('/api/visitors', { lazy: true, server: false })
watch(vc, (v) => { if (v && visitors.value === null) visitors.value = v.count })

/* ---------- ui state ---------- */
const done = ref(false)
const progress = ref(0)
const active = ref('top')
const open = reactive<Record<number, boolean>>({})
const jobEls = ref<HTMLElement[]>([])
function toggleJob(i: number) {
  const el = jobEls.value[i]
  flipToggle(el ? [el] : [], () => { open[i] = !open[i] })
}

/* ---------- contact form ---------- */
const form = reactive({ name: '', email: '', subject: '', message: '', website: '' })
const sending = ref(false)
const status = ref<{ ok: boolean; text: string } | null>(null)
async function submit() {
  status.value = null
  sending.value = true
  try {
    await $fetch('/api/contact', { method: 'POST', body: form })
    status.value = { ok: true, text: "Thank you! Your message has reached me and I'll reply soon." }
    Object.assign(form, { name: '', email: '', subject: '', message: '', website: '' })
  } catch (e: any) {
    status.value = { ok: false, text: e?.data?.statusMessage || 'Something went wrong. Please email me directly.' }
  } finally { sending.value = false }
}

/* ---------- motion ---------- */
let stop: (() => void) | null = null
onMounted(async () => {
  theme.value = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  tick(); clockTimer = setInterval(tick, 1000)
  measureChips()
  if (chipView.value && 'ResizeObserver' in window) { chipRO = new ResizeObserver(measureChips); chipRO.observe(chipView.value) }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { done.value = true; return }
  try {
    const { initMotion } = await import('~/utils/motion')
    stop = await initMotion({
      onLoaderDone: () => { done.value = true },
      setProgress: (n) => { progress.value = n },
      setActive: (id) => { active.value = id },
    })
  } catch (e) {
    console.error(e)
    done.value = true
  }
  setTimeout(() => { done.value = true }, 6000) // failsafe
})
onBeforeUnmount(() => { clearInterval(clockTimer); chipRO?.disconnect(); stop?.() })
</script>

<template>
  <div id="top">
    <a class="skip" href="#main">Skip to content</a>

    <!-- loader -->
    <div v-if="!done" class="loader" aria-hidden="true">
      <div class="loader-mark">
        <svg viewBox="0 0 64 64" width="72" height="72"><rect x="3" y="3" width="58" height="58" rx="17" fill="#FFD23F" stroke="#141413" stroke-width="4" /><path d="M19 47 32 17l13 30M24.5 37h15" fill="none" stroke="#141413" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" /><circle cx="49" cy="16" r="5" fill="#FF6B5E" stroke="#141413" stroke-width="3" /></svg>
      </div>
      <p class="loader-line mono"><b data-loader-count>000</b><span>Loading portfolio</span></p>
    </div>

    <div class="progress" :style="{ transform: `scaleX(${progress / 100})` }" aria-hidden="true" />

    <!-- status bar -->
    <header class="status-bar">
      <div class="sb-in">
        <span class="sb-item"><Icon name="pin" :size="16" /> <span>Sivakasi, India</span></span>
        <span class="sb-item mono sb-clock" aria-label="Current time in India"><Icon name="clock" :size="16" /> <time>{{ clock }}</time> <small>IST</small></span>
        <button class="theme-btn" type="button" :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'" @click="toggleTheme">
          <Icon :name="theme === 'dark' ? 'sun' : 'moon'" :size="18" />
        </button>
      </div>
    </header>

    <!-- floating pill nav -->
    <nav class="pill-nav" aria-label="Primary">
      <ul>
        <li v-for="n in nav" :key="n.id">
          <a :href="'#' + n.id" :class="{ on: active === n.id }" :aria-current="active === n.id ? 'true' : undefined" :aria-label="n.label">
            <Icon :name="n.icon" :size="18" /><span data-scramble-hover>{{ n.label }}</span>
          </a>
        </li>
      </ul>
    </nav>

    <main id="main">
      <!-- HERO -->
      <section id="hero" class="wrap hero" aria-label="Introduction">
        <div class="bento hero-grid">
          <article class="card paper c-intro">
            <p class="eyebrow mono"><i class="dot" /><span data-scramble>Mobile & backend developer</span></p>
            <h1 class="display hero-title" data-hero-title><span>Arul</span> <span>Murugan</span></h1>
            <p class="lead">I build fast, reliable Android and iOS apps with Flutter and React Native, plus the secure APIs, payments and cloud behind them.</p>
            <div class="actions">
              <a class="btn dark" href="/Arul_Resume.pdf" download data-magnetic><Icon name="download" :size="18" /><span>Download resume</span></a>
              <a class="btn line" href="#contact" data-magnetic><span>Let's talk</span><Icon name="right" :size="18" /></a>
            </div>
          </article>

          <article class="card photo c-photo">
            <img src="/img/hero-portrait.webp" width="1000" height="1000" alt="Pen sketch portrait of Arul Murugan" fetchpriority="high" decoding="async">
            <span class="tag mono">Arul Murugan</span>
          </article>

          <article class="card ink c-status">
            <p class="label mono" data-scramble>Status</p>
            <p class="status-line"><i class="pulse" />Available for new projects</p>
            <p class="muted small">Based in Sivakasi, India (IST)</p>
          </article>

          <article class="card sun c-phone">
            <img class="phone-art" src="/img/phone.webp" width="360" height="360" alt="" loading="eager" decoding="async">
            <p class="phone-cap mono">20+ apps live</p>
          </article>

          <article class="card c-about">
            <p class="label mono" data-scramble>About</p>
            <p>Flutter, React Native and the backends that power them. Three years of shipping apps to Google Play and the App Store.</p>
            <a class="link" href="#about"><span>More about me</span><Icon name="right" :size="16" /></a>
          </article>

          <article class="card paper c-chips">
            <div class="chips-head">
              <p class="label mono" data-scramble>Toolbox</p>
              <div class="pager">
                <span class="mono pager-count" aria-hidden="true">{{ chipPage + 1 }} / {{ chipPages }}</span>
                <button type="button" class="pager-btn" aria-label="Previous tools" :disabled="chipPage === 0" @click="goChips(-1)"><Icon name="left" :size="18" /></button>
                <button type="button" class="pager-btn" aria-label="Next tools" :disabled="chipPage >= chipPages - 1" @click="goChips(1)"><Icon name="right" :size="18" /></button>
              </div>
            </div>
            <div ref="chipView" class="chips-view" @scroll.passive="onChipScroll">
              <ul class="chips">
                <li v-for="(c, i) in heroChips" :key="c" :class="'t' + (i % 4)">{{ c }}</li>
              </ul>
            </div>
          </article>

          <article class="card ink c-stats">
            <ul class="stat-grid">
              <li v-for="s in stats" :key="s.label"><b class="num" :data-count="s.n">{{ s.n }}+</b><span>{{ s.label }}</span></li>
            </ul>
          </article>

          <a class="card violet c-mail" :href="'mailto:' + EMAIL" data-magnetic-card>
            <p class="label mono" data-scramble>Say hello</p>
            <p class="mail-line display-sm">{{ EMAIL }}</p>
            <span class="round"><Icon name="arrow" :size="22" /></span>
          </a>

          <article class="card c-social">
            <p class="label mono" data-scramble>Find me online</p>
            <ul class="soc">
              <li v-for="s in socials" :key="s.id">
                <a :href="s.href" target="_blank" rel="noopener" :aria-label="s.label + ' (opens in a new tab)'" data-magnetic><Icon :name="s.id" :size="22" /></a>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <!-- MARQUEE -->
      <div class="marquee" aria-hidden="true">
        <div class="marquee-track">
          <template v-for="n in 2" :key="n"><span v-for="m in marquee" :key="m + n" class="display-sm">{{ m }}<i /></span></template>
        </div>
        <div class="marquee-track outline">
          <template v-for="n in 2" :key="n"><span v-for="m in marqueeRev" :key="m + n" class="display-sm">{{ m }}<i /></span></template>
        </div>
      </div>

      <!-- ABOUT -->
      <section id="about" class="wrap block">
        <header class="sec-head">
          <p class="label mono" data-scramble>01 / About</p>
          <h2 class="display h2" data-split-title>Code that <span class="hl">ships</span>, apps that last</h2>
        </header>
        <div class="bento about-grid">
          <article class="card paper c-stmt" data-reveal="blur">
            <p class="statement display-sm" data-statement>{{ aboutLine }}</p>
          </article>
          <article class="card c-para" data-reveal="blur">
            <p>With 3+ years of experience I build cross-platform apps with Flutter and React Native, and the REST APIs behind them with PHP, Laravel and MySQL. I've released apps on both Android and iOS.</p>
          </article>
          <article class="card sun c-checks" data-reveal="blur">
            <ul class="checks">
              <li><Icon name="check" :size="18" /><span>Design, development, deployment, optimisation and maintenance</span></li>
              <li><Icon name="check" :size="18" /><span>Servers, AWS hosting and domains, kept reliable and secure</span></li>
              <li><Icon name="check" :size="18" /><span>Clean, maintainable code that gets more efficient over time</span></li>
            </ul>
          </article>
          <article class="card ink c-resume" data-reveal="blur">
            <div>
              <p class="label mono">Resume</p>
              <p class="display-sm">Want the full story?</p>
            </div>
            <a class="btn sunbtn" href="/Arul_Resume.pdf" download data-magnetic><Icon name="download" :size="18" /><span>Download PDF</span></a>
          </article>
        </div>
      </section>

      <!-- SKILLS -->
      <section id="skills" class="wrap block">
        <header class="sec-head">
          <p class="label mono" data-scramble>02 / Skills</p>
          <h2 class="display h2" data-split-title>Skills that take a product from <span class="hl">idea to store</span></h2>
        </header>
        <div class="bento skills-grid carousel" tabindex="0" role="region" aria-label="Skills, scrollable">
          <article v-for="(s, i) in skills" :key="s.t" class="card sk" :class="[s.tone, 's' + (i + 1)]" data-reveal="cascade">
            <div class="sk-ico"><Icon :name="s.icon" :size="24" /></div>
            <h3 class="display-sm">{{ s.t }}</h3>
            <ul class="chips"><li v-for="t in s.tags" :key="t">{{ t }}</li></ul>
          </article>
        </div>
        <p class="swipe mono">Swipe for more <Icon name="swipe" :size="16" /></p>
      </section>

      <!-- JOURNEY -->
      <section id="journey" class="wrap block">
        <header class="sec-head">
          <p class="label mono" data-scramble>03 / Experience</p>
          <h2 class="display h2" data-split-title>My <span class="hl">journey</span> so far</h2>
        </header>
        <div class="bento jobs-grid carousel" tabindex="0" role="region" aria-label="Experience, scrollable">
          <article v-for="(j, i) in jobs" :key="j.org" :ref="(el) => { if (el) jobEls[i] = el as HTMLElement }" class="card job" :class="[j.tone, 'j' + (i + 1), { open: open[i] }]" data-reveal="cascade">
            <div class="job-top">
              <span class="yr display" data-digits>{{ j.yr }}</span>
              <span class="mono span-txt">{{ j.span }}</span>
            </div>
            <h3 class="job-role">{{ j.role }}</h3>
            <p class="org"><b>{{ j.org }}</b> · {{ j.meta }}</p>
            <ul :id="'job-points-' + i" class="points"><li v-for="p in j.points" :key="p">{{ p }}</li></ul>
            <button type="button" class="readmore" :aria-expanded="!!open[i]" :aria-controls="'job-points-' + i" @click="toggleJob(i)">
              <span>{{ open[i] ? 'Show less' : 'Read more' }}</span><Icon :name="open[i] ? 'minus' : 'plus'" :size="16" />
            </button>
            <ul class="chips"><li v-for="t in j.tags" :key="t">{{ t }}</li></ul>
          </article>
        </div>
        <p class="swipe mono">Swipe for more <Icon name="swipe" :size="16" /></p>
      </section>

      <!-- MAJOR APPS -->
      <section id="apps" class="hs" data-hscroll>
        <div class="hs-in">
          <header class="sec-head wrap">
            <p class="label mono" data-scramble>04 / Major apps</p>
            <h2 class="display h2" data-split-title>A few of my <span class="hl">major apps</span></h2>
            <p class="sub">A selection of the biggest things I've built. In total I've delivered 40+ projects and 20+ live apps.</p>
          </header>
          <div class="hs-view">
            <div class="track" data-track tabindex="0" role="region" aria-label="Major apps, scrollable">
              <article v-for="(a, i) in apps" :key="a.name" class="card app-card" :style="{ '--i': i }">
                <div class="app-vis" :style="{ '--c': a.color }">
                  <span class="app-no mono">{{ String(i + 1).padStart(2, '0') }}</span>
                  <b class="display">{{ a.icon }}</b>
                </div>
                <p class="label mono">{{ a.kind }}</p>
                <h3 class="display-sm">{{ a.name }}</h3>
                <p class="app-text">{{ a.text }}</p>
                <ul class="chips"><li v-for="t in a.tags" :key="t">{{ t }}</li></ul>
                <div class="store">
                  <a v-for="[l, u] in a.links" :key="u" :href="u" target="_blank" rel="noopener" class="btn small line"><span>{{ l }}</span><Icon name="arrow" :size="16" /><span class="sr">(opens in a new tab)</span></a>
                  <span v-if="!a.links.length" class="muted small">Private project, no public listing</span>
                </div>
              </article>
              <article class="card sun app-end">
                <p class="display-sm">And many more...</p>
                <p>20+ live apps and 40+ projects across Srisoftwarez, FxCareer.eu and freelance work.</p>
                <a class="btn dark" href="#contact"><span>Start a project</span><Icon name="right" :size="18" /></a>
              </article>
            </div>
          </div>
          <p class="swipe mono wrap">Swipe for more <Icon name="swipe" :size="16" /></p>
        </div>
      </section>

      <!-- EDUCATION -->
      <section id="education" class="wrap block">
        <header class="sec-head">
          <p class="label mono" data-scramble>05 / Education</p>
          <h2 class="display h2" data-split-title>Where it all <span class="hl">started</span></h2>
        </header>
        <div class="bento edu-grid">
          <article class="card paper c-degree" data-reveal="left">
            <div class="sk-ico"><Icon name="cap" :size="26" /></div>
            <h3 class="display-sm">Bachelor of Computer Science</h3>
            <p>Sri Kaliswari College, Sivakasi</p>
            <p class="mono muted">2020 — 2023</p>
          </article>
          <article class="card sun c-cgpa" data-reveal="flipy">
            <p class="label mono">CGPA</p>
            <b class="display big">7.95</b>
          </article>
        </div>
      </section>

      <!-- CONTACT -->
      <section id="contact" class="wrap block">
        <header class="sec-head">
          <p class="label mono" data-scramble>06 / Contact</p>
          <h2 class="display h2" data-split-title>Let's build something <span class="hl">great</span> together</h2>
        </header>
        <div class="bento contact-grid">
          <article class="card c-info" data-reveal="left">
            <p class="lead">Have a project, a role, or a question about mobile apps and payments? Send a message and I'll get back to you.</p>
            <a class="mail-big display-sm" :href="'mailto:' + EMAIL">{{ EMAIL }}</a>
            <ul class="info-list">
              <li><Icon name="pin" :size="20" /><span>Sivakasi, Tamil Nadu, India</span></li>
              <li v-for="s in socials" :key="s.id"><Icon :name="s.id" :size="20" /><a :href="s.href" target="_blank" rel="noopener">{{ s.handle }}<span class="sr"> (opens in a new tab)</span></a></li>
            </ul>
          </article>
          <form class="card paper c-form" novalidate @submit.prevent="submit" data-reveal="right">
            <div class="row">
              <div class="field"><label for="f-name">Your name</label><input id="f-name" v-model="form.name" required minlength="2" maxlength="100" autocomplete="name" placeholder="Jane Doe"></div>
              <div class="field"><label for="f-email">Email</label><input id="f-email" v-model="form.email" type="email" required maxlength="150" autocomplete="email" placeholder="jane@company.com"></div>
            </div>
            <div class="field"><label for="f-sub">Subject</label><input id="f-sub" v-model="form.subject" maxlength="150" placeholder="Project enquiry"></div>
            <div class="field"><label for="f-msg">Message</label><textarea id="f-msg" v-model="form.message" required minlength="10" maxlength="4000" rows="5" placeholder="Tell me about your project..." /></div>
            <input v-model="form.website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" name="website">
            <div v-if="status" class="notice" :class="status.ok ? 'ok' : 'err'" role="status">{{ status.text }}</div>
            <button class="btn dark" :disabled="sending" data-magnetic><span>{{ sending ? 'Sending...' : 'Send message' }}</span><Icon name="send" :size="18" /></button>
          </form>
        </div>
      </section>
    </main>

    <footer class="wrap foot">
      <p>© {{ new Date().getFullYear() }} Arul Murugan · iqarul.dev</p>
      <p v-if="visitors !== null">Total visitors: {{ visitors.toLocaleString('en-IN') }}</p>
      <a href="#top" class="link"><span>Back to top</span><Icon name="arrow" :size="16" /></a>
    </footer>

    <div class="cursor-ring" aria-hidden="true" />
    <div class="cursor-dot" aria-hidden="true" />
  </div>
</template>
