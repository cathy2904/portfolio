import { motion } from 'framer-motion'

// Révèle un texte lettre par lettre. Le texte complet reste lisible par les lecteurs d'écran.
export function SplitText({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span className="split">
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wi, words) => (
        <span key={wi} className="word" aria-hidden="true">
          {[...word].map((ch, ci) => (
            <motion.span
              key={ci}
              className="char"
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.55, delay: delay + (wi * 8 + ci) * 0.035, ease: [0.22, 1, 0.36, 1] }}
            >
              {ch}
            </motion.span>
          ))}
          {wi < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}
