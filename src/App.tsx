import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CountUp } from './components/CountUp'
import { Glow } from './components/Glow'
import { Palette, type Action } from './components/Palette'
import { SplitText } from './components/SplitText'
import { AnimatedTitle, EASE, Kicker, LevelGate, Reveal, Veil } from './components/Transitions'
import { Tilt } from './components/Tilt'
import { Arrow, Check, Download, Link as LinkIcon, Mail, Moon, Phone, Sun } from './components/Icons'
import { content, type Lang } from './content'
import { site } from './site'

type Theme = 'dark' | 'light'
const SECTIONS = ['parcours', 'competences', 'formation', 'contact'] as const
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

function Heading({ id, kicker, title, intro }: { id: string; kicker: string; title: string; intro?: string }) {
  return (
    <div className="heading">
      <Kicker>{kicker}</Kicker>
      <AnimatedTitle id={id} text={title} />
      {intro && (
        <Reveal delay={0.25}>
          <p className="intro">{intro}</p>
        </Reveal>
      )}
    </div>
  )
}

function reduceMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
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
  const heroRef = useRef<HTMLElement>(null)
  const questsRef = useRef<HTMLOListElement>(null)
  const t = content[lang]

  const { scrollYProgress } = useScroll()
  const xp = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 })
  const { scrollYProgress: questProgress } = useScroll({ target: questsRef, offset: ['start 75%', 'end 60%'] })
  const questLine = useSpring(questProgress, { stiffness: 110, damping: 24, mass: 0.3 })
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroTextY = useTransform(heroProgress, [0, 1], [0, -70])
  const heroTextOpacity = useTransform(heroProgress, [0, 0.8], [1, 0.25])
  const heroCardY = useTransform(heroProgress, [0, 1], [0, 50])
  const heroCardScale = useTransform(heroProgress, [0, 1], [1, 0.94])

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
    const id = window.setTimeout(() => setToast(null), 2000)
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

  const [veil, setVeil] = useState<{ tag: string; label: string } | null>(null)
  const busy = useRef(false)
  const jump = useCallback(
    (id: string, label?: string, n?: number, hashId = id) => {
      const el = document.getElementById(id)
      if (!el || busy.current) return
      const go = () => {
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
        history.replaceState(null, '', `#${hashId}`)
      }
      if (reduceMotion()) {
        go()
        return
      }
      busy.current = true
      setVeil({ tag: n ? `${t.ui.level} ${String(n).padStart(2, '0')}` : '', label: label ?? '' })
      window.setTimeout(go, 240)
      window.setTimeout(() => setVeil(null), 420)
      window.setTimeout(() => {
        busy.current = false
      }, 900)
    },
    [t.ui.level],
  )
  const goSection = useCallback((sec: (typeof SECTIONS)[number]) => jump(`gate-${sec}`, t.nav[sec], SECTIONS.indexOf(sec) + 1, `sec-${sec}`), [jump, t.nav])
  const goTop = useCallback(() => jump('accueil', t.hero.name), [jump, t.hero.name])
  const onJump = (sec: (typeof SECTIONS)[number]) => (e: React.MouseEvent) => {
    e.preventDefault()
    setMenuOpen(false)
    goSection(sec)
  }

  const actions: Action[] = useMemo(
    () => [
      { id: 'home', label: `${t.ui.goTo} ${t.hero.name}`, run: goTop },
      ...SECTIONS.map((sec) => ({ id: sec, label: `${t.ui.goTo} ${t.nav[sec]}`, run: () => goSection(sec) })),
      { id: 'theme', label: t.ui.toTheme, hint: theme === 'dark' ? 'clair' : 'sombre', run: () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')) },
      { id: 'lang', label: t.ui.toLang, hint: lang === 'fr' ? 'EN' : 'FR', run: () => setLang((v) => (v === 'fr' ? 'en' : 'fr')) },
    ],
    [t, theme, lang, goTop, goSection],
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
          <a className="brand" href="#accueil" onClick={(e) => { e.preventDefault(); goTop() }}>
            <span className="brand-mark" aria-hidden="true">K</span>
            <span className="brand-name">Yendoumam K.</span>
            <span className="level" title={t.ui.level}>
              {t.ui.level} {t.stats[0].value}
            </span>
          </a>

          <nav id="nav" className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Navigation principale">
            {SECTIONS.map((s) => (
              <a key={s} href={`#sec-${s}`} aria-current={active === s ? 'true' : undefined} onClick={onJump(s)}>
                {active === s && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="nav-text">{t.nav[s]}</span>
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
        <section id="accueil" className="hero" aria-labelledby="hero-title" ref={heroRef}>
          <div className="hero-grid">
            <motion.div className="hero-text" style={{ y: heroTextY, opacity: heroTextOpacity }}>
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
                <a className="btn primary" href="#sec-contact" onClick={onJump('contact')}>
                  <Mail /> {t.hero.contact}
                </a>
                <a className="btn ghost" href="#sec-parcours" onClick={onJump('parcours')}>
                  {t.hero.start} <Arrow />
                </a>
                {site.phone && (
                  <a className="btn ghost" href={site.phoneHref}>
                    <Phone /> {site.phone}
                  </a>
                )}
                {site.cv && (
                  <a className="btn ghost" href={site.cv} target="_blank" rel="noopener">
                    <Download /> {t.hero.cv}
                  </a>
                )}
              </motion.div>
            </motion.div>

            <motion.div className="hero-card-wrap" style={{ y: heroCardY, scale: heroCardScale }}>
            <motion.div initial={{ opacity: 0, scale: 0.94, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }}>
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
                  <div>
                    <dt>{t.hero.cardGear}</dt>
                    <dd className="gear">
                      {t.hero.cardGearValue.split(' · ').map((g) => (
                        <span key={g}>{g}</span>
                      ))}
                    </dd>
                  </div>
                  <div><dt>{t.hero.cardBase}</dt><dd>{t.hero.cardBaseValue}</dd></div>
                </dl>
              </Glow>
              </Tilt>
            </motion.div>
            </motion.div>
          </div>

          <ul className="stats" aria-label="Statistiques">
            {t.stats.map((s) => (
              <li key={s.label}>
                <strong>
                  {s.prefix}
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
        <LevelGate id="gate-parcours" n={1} level={t.ui.level} label={t.nav.parcours} />
        <section id="sec-parcours" className="section" aria-labelledby="h-parcours">
          <Heading id="h-parcours" kicker="01" title={t.parcours.title} intro={t.parcours.intro} />
          <ol className="quests" ref={questsRef}>
            <span className="path" aria-hidden="true">
              <motion.span className="path-fill" style={{ scaleY: questLine }} />
            </span>
            {t.parcours.items.map((q, i) => (
              <li key={q.org}>
                <span className="node" aria-hidden="true" />
                <Reveal delay={0.05} from="left">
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
                      {q.points.map((p, pi) => (
                        <motion.li key={p} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '0px 0px 12% 0px' }} transition={{ duration: 0.4, delay: 0.05 + pi * 0.05, ease: EASE }}>
                          {p}
                        </motion.li>
                      ))}
                    </ul>
                    <ul className="tags" aria-label="Technologies">
                      {q.tags.map((tag, ti) => (
                        <motion.li key={tag} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '0px 0px 12% 0px' }} transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.15 + ti * 0.02 }}>
                          {tag}
                        </motion.li>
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
        <LevelGate id="gate-competences" n={2} level={t.ui.level} label={t.nav.competences} />
        <section id="sec-competences" className="section" aria-labelledby="h-skills">
          <Heading id="h-skills" kicker="02" title={t.skills.title} intro={t.skills.intro} />
          <div className="inventory">
            {[...t.skills.groups, t.skills.soft].map((g, i) => (
              <Reveal key={g.name} delay={(i % 3) * 0.08} from="scale">
                <Glow as="section" className={`card slot ${i === t.skills.groups.length ? 'wide' : ''}`}>
                  <h3>{g.name}</h3>
                  <ul className="tags">
                    {g.items.map((it, ii) => (
                      <motion.li key={it} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '0px 0px 12% 0px' }} transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.05 + Math.min(ii, 8) * 0.02 }}>
                        {it}
                      </motion.li>
                    ))}
                  </ul>
                </Glow>
              </Reveal>
            ))}
          </div>
        </section>

        {/* DIPLOMES */}
        <LevelGate id="gate-formation" n={3} level={t.ui.level} label={t.nav.formation} />
        <section id="sec-formation" className="section" aria-labelledby="h-formation">
          <Heading id="h-formation" kicker="03" title={t.formation.title} />
          <ul className="degrees">
            {t.formation.items.map((d, i) => (
              <li key={d.degree}>
                <Reveal from={i % 2 ? 'right' : 'left'}>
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

        {/* CONTACT */}
        <LevelGate id="gate-contact" n={4} level={t.ui.level} label={t.nav.contact} />
        <section id="sec-contact" className="section contact" aria-labelledby="h-contact">
          <Reveal from="scale">
            <Glow className="card join">
              <Kicker>04</Kicker>
              <AnimatedTitle id="h-contact" text={t.contact.title} />
              <p className="intro">{t.contact.text}</p>
              <div className="cta">
                <a className="btn primary big" href={`mailto:${site.email}`}>
                  <Mail /> {t.contact.email}
                </a>
                {site.phone && (
                  <a className="btn ghost" href={site.phoneHref}>
                    <Phone /> {site.phone}
                  </a>
                )}
                {site.cv && (
                  <a className="btn ghost" href={site.cv} target="_blank" rel="noopener">
                    <Download /> {t.contact.cv}
                  </a>
                )}
                {socials.map((s) => (
                  <a key={s.label} className="btn ghost" href={s.href} target="_blank" rel="noreferrer noopener">
                    <LinkIcon /> {s.label}
                  </a>
                ))}
              </div>
              <p className="mail">
                {site.email}
                {site.phone && <> · {site.phone}</>}
              </p>
            </Glow>
          </Reveal>
        </section>
      </main>

      <Veil show={veil !== null} tag={veil?.tag ?? ''} label={veil?.label ?? ''} />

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
