import { AnimatePresence, motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'
import { useRef } from 'react'

export const EASE = [0.22, 1, 0.36, 1] as const

type From = 'up' | 'left' | 'right' | 'scale'
const OFFSET: Record<From, { x?: number; y?: number; scale?: number }> = {
  up: { y: 28 },
  left: { x: -40 },
  right: { x: 40 },
  scale: { scale: 0.94, y: 16 },
}

// Apparition à l'entrée dans l'écran, avec une direction selon le type de bloc.
export function Reveal({ children, delay = 0, className, from = 'up' }: { children: ReactNode; delay?: number; className?: string; from?: From }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...OFFSET[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px 8% 0px' }}
      transition={{ duration: 0.65, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

// Titre dont chaque mot monte depuis un masque. Le déclenchement se fait sur le titre entier,
// car un mot caché par son masque ne serait jamais détecté comme visible.
export function AnimatedTitle({ id, text }: { id: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  return (
    <h2 id={id} ref={ref}>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          <span className="mask">
            <motion.span
              className="mask-in"
              initial={false}
              animate={seen ? { y: '0%', rotate: 0 } : { y: '112%', rotate: 5 }}
              transition={{ duration: 0.75, delay: seen ? 0.08 + i * 0.07 : 0, ease: EASE }}
            >
              {word}
            </motion.span>
          </span>{' '}
        </span>
      ))}
    </h2>
  )
}

// Petit trait qui se déploie devant le numéro de section.
export function Kicker({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  return (
    <p className="kicker" ref={ref}>
      <motion.span className="kicker-line" aria-hidden="true" initial={false} animate={{ scaleX: seen ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }} />
      <motion.span initial={false} animate={seen ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }} transition={{ duration: 0.5, delay: seen ? 0.15 : 0, ease: EASE }}>
        {children}
      </motion.span>
    </p>
  )
}

// Séparateur entre deux sections : les lignes se déploient et le losange tourne au fil du défilement.
export function LevelGate({ id, n, level, label }: { id: string; n: number; level: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 92%', 'start 52%'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })
  const rotate = useTransform(p, [0, 1], [-135, 45])
  const scale = useTransform(p, [0, 0.55, 1], [0.2, 1.35, 1])
  const textOpacity = useTransform(p, [0.35, 1], [0, 1])
  const textY = useTransform(p, [0.35, 1], [14, 0])
  return (
    <div className="gate" id={id} ref={ref} aria-hidden="true">
      <motion.span className="gate-line left" style={{ scaleX: p }} />
      <div className="gate-core">
        <motion.span className="gate-diamond" style={{ rotate, scale }} />
        <motion.p className="gate-label" style={{ opacity: textOpacity, y: textY }}>
          <b>
            {level} {String(n).padStart(2, '0')}
          </b>
          <span>{label}</span>
        </motion.p>
      </div>
      <motion.span className="gate-line right" style={{ scaleX: p }} />
    </div>
  )
}

// Rideau de transition quand on change de section depuis le menu, les boutons ou les actions rapides.

// Fondu entre deux sections : l'écran s'estompe, la page saute, puis l'écran se dissipe.
// Un voile uni aux couleurs du thème, sans motif, avec le nom de la section en filigrane.
export function Veil({ show, tag, label }: { show: boolean; tag: string; label: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="veil"
          className="veil"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: 0.38, ease: 'easeInOut' } }}
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.08, duration: 0.25, ease: EASE } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.2 } }}
          >
            {tag && <small>{tag}</small>}
            <strong>{label}</strong>
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
