import type { ElementType, ReactNode } from 'react'

type Props = { as?: ElementType; className?: string; children: ReactNode }

// Carte du site : couleurs unies, ombre dure façon jeu au survol (voir styles.css)
export function Glow({ as: Tag = 'div', className = '', children }: Props) {
  return <Tag className={`glow ${className}`}>{children}</Tag>
}
