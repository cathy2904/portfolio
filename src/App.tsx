import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion'
import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CountUp } from './components/CountUp'
import { Glow } from './components/Glow'
import { Palette, type Action } from './components/Palette'
import { SplitText } from './components/SplitText'
import { Tilt } from './components/Tilt'
import { Arrow, Check, Download, Link as LinkIcon, Lock, Mail, Moon, Sun } from './components/Icons'
import { content, type Lang } from './content'
import { site } from './site'

type Theme = 'dark' | 'light'
const SECTIONS = ['parcours', 'competences', 'formation', 'projets', 'contact'] as const
const RIBBON = ['Java', 'Spring Boot', 'Angular', 'React', 'Next.js', 'Node.js', 'NestJS', 'TypeScript', 'Python', 'PostgreSQL', 'MongoDB', 'Docker', 'GitHub Actions', 'Jest', 'Playwright']

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* stockage indisponible : on ignore */
  }
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function Heading({ id, kicker, title, intro }: { id: string; kicker: string; title: string; intro?: string }) {
  return (
    <Reveal className="heading">
      <p className="kicker">{kicker}</p>
      <h2 id={id}>{title}</h2>
      {intro && <p className="intro">{intro}</p>}
    </Reveal>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = read('lang')
    if (saved === 'fr' || saved === 'en') return saved
    return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'fr'
  })
  const [theme, setTheme] = useState<Theme>(() => (read('theme') === 'light' ? 'light' : 'dark'))
  const [active, setActive] = useState<string>('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [reached, setReached] = useState<string[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const questsRef = useRef<HTMLOListElement>(null)
  const t = content[lang]

  const { scrollYProgress } = useScroll()
  const xp = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 })
  const { scrollYProgress: questProgress } = useScroll({ target: questsRef, offset: ['start 75%', 'end 60%'] })
  const questLine = useSpring(questProgress, { stiffness: 110, damping: 24, mass: 0.3 })

  useEffect(() => {
    document.documentElement.lang = t.htmlLang
    document.documentElement.dataset.theme = theme
    write('lang', lang)
    write('theme', theme)
  }, [lang, theme, t.htmlLang])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const id = e.target.id.replace('sec-', '')
          setActive(id)
          setReached((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach((s) => {
      const el = document.getElementById(`sec-${s}`)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  const latest = reached[reached.length - 1]
  useEffect(() => {
    if (!latest) return
    setToast(latest)
    const id = window.setTimeout(() => setToast(null), 3800)
    return () => window.clearTimeout(id)
  }, [latest])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = useCallback((id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), [])
  const actions: Action[] = useMemo(
    () => [
      { id: 'home', label: `${t.ui.goTo} ${t.hero.name}`, run: () => go('accueil') },
      ...SECTIONS.map((sec) => ({ id: sec, label: `${t.ui.goTo} ${t.nav[sec]}`, run: () => go(`sec-${sec}`) })),
      { id: 'theme', label: t.ui.toTheme, hint: theme === 'dark' ? 'clair' : 'sombre', run: () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')) },
      { id: 'lang', label: t.ui.toLang, hint: lang === 'fr' ? 'EN' : 'FR', run: () => setLang((v) => (v === 'fr' ? 'en' : 'fr')) },
    ],
    [t, theme, lang, go],
  )

  const socials = [
    { href: site.linkedin, label: t.contact.linkedin },
    { href: site.github, label: t.contact.github },
  ].filter((s) => s.href)

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        {t.skip}
      </a>

      <header className="hud">
        <div className="hud-inner">
          <a className="brand" href="#accueil">
            <span className="brand-mark" aria-hidden="true">K</span>
            <span className="brand-name">Yendoumam K.</span>
            <span className="level" title={t.ui.level}>
              {t.ui.level} {t.stats[0].value}
            </span>
          </a>

          <nav id="nav" className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Navigation principale">
            {SECTIONS.map((s) => (
              <a key={s} href={`#sec-${s}`} aria-current={active === s ? 'true' : undefined} onClick={() => setMenuOpen(false)}>
                {t.nav[s]}
              </a>
            ))}
          </nav>

          <div className="tools">
            <p className="trophies" title={t.ui.achievements}>
              {t.ui.achievements} {reached.length}/{SECTIONS.length}
            </p>
            <button type="button" className="chip actions" onClick={() => setPaletteOpen(true)} aria-haspopup="dialog">
              {t.ui.actions} <kbd>Ctrl K</kbd>
            </button>
            <button type="button" className="chip" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} aria-label={t.ui.lang}>
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <button type="button" className="chip icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t.ui.theme}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <button type="button" className="chip burger" aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen(!menuOpen)}>
              {t.ui.menu}
            </button>
          </div>
        </div>
        <div className="xp" role="progressbar" aria-label={t.ui.xp} aria-hidden="true">
          <motion.span style={{ scaleX: xp }} />
        </div>
      </header>

      <main id="main">
        {/* ECRAN TITRE */}
        <section id="accueil" className="hero" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-text">
              <motion.p className="kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                {t.hero.kicker}
              </motion.p>
              <h1 id="hero-title">
                <SplitText key={t.hero.name + lang} text={t.hero.name} delay={0.1} />
                <motion.span className="role" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }}>
                  {t.hero.role}
                </motion.span>
              </h1>
              <motion.p className="pitch" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}>
                {t.hero.pitch}
              </motion.p>
              <motion.p className="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <span className="pulse" aria-hidden="true" />
                <strong>{t.hero.status}</strong>
                <span>{t.hero.statusSub}</span>
              </motion.p>
              <motion.div className="cta" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <a className="btn primary" href="#sec-contact">
                  <Mail /> {t.hero.contact}
                </a>
                <a className="btn ghost" href="#sec-parcours">
                  {t.hero.start} <Arrow />
                </a>
                {site.cv && (
                  <a className="btn ghost" href={site.cv} download>
                    <Download /> {t.hero.cv}
                  </a>
                )}
              </motion.div>
            </div>

            <motion.div className="hero-card-wrap" initial={{ opacity: 0, scale: 0.94, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
              <Tilt>
              <Glow className="card player">
                <div className="photo">
                  <img src={site.photo} alt={t.hero.photoAlt} width={600} height={600} fetchPriority="high" />
                  <span className="badge">
                    {t.ui.level} {t.stats[0].value}
                  </span>
                </div>
                <dl className="sheet">
                  <div><dt>{t.hero.cardClass}</dt><dd>{t.hero.cardClassValue}</dd></div>
                  <div><dt>{t.hero.cardGear}</dt><dd>{t.hero.cardGearValue}</dd></div>
                  <div><dt>{t.hero.cardBase}</dt><dd>{t.hero.cardBaseValue}</dd></div>
                </dl>
              </Glow>
              </Tilt>
            </motion.div>
          </div>

          <ul className="stats" aria-label="Statistiques">
            {t.stats.map((s) => (
              <li key={s.label}>
                <strong>
                  <CountUp to={s.value} />
                  {s.suffix}
                </strong>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>

          <div className="ribbon" role="group" aria-label={t.ui.techRibbon}>
            <ul className="ribbon-track">
              {[...RIBBON, ...RIBBON].map((x, i) => (
                <li key={i} aria-hidden={i >= RIBBON.length ? 'true' : undefined}>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* QUETES */}
        <section id="sec-parcours" className="section" aria-labelledby="h-parcours">
          <Heading id="h-parcours" kicker="01" title={t.parcours.title} intro={t.parcours.intro} />
          <ol className="quests" ref={questsRef}>
            <span className="path" aria-hidden="true">
              <motion.span className="path-fill" style={{ scaleY: questLine }} />
            </span>
            {t.parcours.items.map((q, i) => (
              <li key={q.org}>
                <span className="node" aria-hidden="true" />
                <Reveal delay={0.05}>
                  <Glow as="article" className="card quest">
                    <header>
                      <p className="quest-meta">
                        <span className="done">
                          <Check /> {t.parcours.done}
                        </span>
                        <span>{q.period}</span>
                        <span>{q.duration}</span>
                      </p>
                      <h3>{q.role}</h3>
                      <p className="org">
                        {q.org}, {q.place}
                      </p>
                      <p className="about">{q.about}</p>
                    </header>
                    <p className="loot">{t.parcours.loot}</p>
                    <ul className="points">
                      {q.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                    <ul className="tags" aria-label="Technologies">
                      {q.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                    <span className="quest-num" aria-hidden="true" data-n={String(t.parcours.items.length - i).padStart(2, '0')} />
                  </Glow>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* INVENTAIRE */}
        <section id="sec-competences" className="section" aria-labelledby="h-skills">
          <Heading id="h-skills" kicker="02" title={t.skills.title} intro={t.skills.intro} />
          <div className="inventory">
            {[...t.skills.groups, t.skills.soft].map((g, i) => (
              <Reveal key={g.name} delay={(i % 3) * 0.08}>
                <Glow as="section" className={`card slot ${i === t.skills.groups.length ? 'wide' : ''}`}>
                  <h3>{g.name}</h3>
                  <ul className="tags">
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </Glow>
              </Reveal>
            ))}
          </div>
        </section>

        {/* DIPLOMES */}
        <section id="sec-formation" className="section" aria-labelledby="h-formation">
          <Heading id="h-formation" kicker="03" title={t.formation.title} />
          <ul className="degrees">
            {t.formation.items.map((d) => (
              <li key={d.degree}>
                <Reveal>
                  <Glow as="article" className="card degree">
                    <span className="trophy" aria-hidden="true">{d.level}</span>
                    <div>
                      <h3>{d.degree}</h3>
                      <p className="org">
                        {d.school} · {d.period}
                      </p>
                      <p className="about">{d.about}</p>
                    </div>
                  </Glow>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal className="langs">
            <h3>{t.formation.langsTitle}</h3>
            <ul>
              {t.formation.langs.map((l) => (
                <li key={l.name}>
                  <strong>{l.name}</strong> {l.level}
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* NIVEAU VERROUILLE */}
        <section id="sec-projets" className="section" aria-labelledby="h-projets">
          <Heading id="h-projets" kicker="04" title={t.projets.title} />
          <Reveal>
            <div className="card locked">
              <span className="lock"><Lock /></span>
              <div>
                <p className="locked-tag">{t.projets.locked}</p>
                <p>{t.projets.text}</p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* CONTACT */}
        <section id="sec-contact" className="section contact" aria-labelledby="h-contact">
          <Reveal>
            <Glow className="card join">
              <p className="kicker">05</p>
              <h2 id="h-contact">{t.contact.title}</h2>
              <p className="intro">{t.contact.text}</p>
              <div className="cta">
                <a className="btn primary big" href={`mailto:${site.email}`}>
                  <Mail /> {t.contact.email}
                </a>
                {site.cv && (
                  <a className="btn ghost" href={site.cv} download>
                    <Download /> {t.contact.cv}
                  </a>
                )}
                {socials.map((s) => (
                  <a key={s.label} className="btn ghost" href={s.href} target="_blank" rel="noreferrer noopener">
                    <LinkIcon /> {s.label}
                  </a>
                ))}
              </div>
              <p className="mail">{site.email}</p>
            </Glow>
          </Reveal>
        </section>
      </main>

      <div className="toast-zone" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.p key={toast} className="toast" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
              <span className="toast-ico" aria-hidden="true">★</span>
              <span>
                <strong>{t.ui.achievement}</strong>
                {t.nav[toast as (typeof SECTIONS)[number]]}
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={actions} labels={{ title: t.ui.actionsTitle, hint: t.ui.actionsHint, search: t.ui.search, noResult: t.ui.noResult, close: t.ui.close }} />

      <footer className="footer">
        <p>{t.contact.footer}</p>
      </footer>
    </MotionConfig>
  )
}
