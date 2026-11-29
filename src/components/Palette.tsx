import { useEffect, useMemo, useRef, useState } from 'react'

export type Action = { id: string; label: string; hint?: string; run: () => void }

type Props = { open: boolean; onClose: () => void; actions: Action[]; labels: { title: string; hint: string; search: string; noResult: string; close: string } }

// Menu rapide façon jeu (Ctrl ou Cmd + K), basé sur <dialog> : focus piégé et Échap gérés par le navigateur
export function Palette({ open, onClose, actions, labels }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)

  const list = useMemo(() => actions.filter((a) => a.label.toLowerCase().includes(q.trim().toLowerCase())), [actions, q])

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ('')
      setI(0)
      requestAnimationFrame(() => input.current?.focus())
    }
    if (!open && d.open) d.close()
  }, [open])

  const run = (a?: Action) => {
    if (!a) return
    onClose()
    requestAnimationFrame(() => a.run())
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setI((v) => Math.min(v + 1, list.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setI((v) => Math.max(v - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(list[i])
    }
  }

  return (
    <dialog ref={ref} className="palette" aria-labelledby="palette-title" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="palette-box" onKeyDown={onKey}>
        <div className="palette-head">
          <h2 id="palette-title">{labels.title}</h2>
          <button type="button" className="chip" onClick={onClose}>
            {labels.close}
          </button>
        </div>
        <input
          ref={input}
          className="palette-input"
          type="text"
          value={q}
          placeholder={labels.search}
          aria-label={labels.search}
          aria-controls="palette-list"
          aria-activedescendant={list[i] ? `pal-${list[i].id}` : undefined}
          onChange={(e) => {
            setQ(e.target.value)
            setI(0)
          }}
        />
        <ul id="palette-list" role="listbox" aria-label={labels.title}>
          {list.map((a, idx) => (
            <li key={a.id} id={`pal-${a.id}`} role="option" aria-selected={idx === i} className={idx === i ? 'on' : ''} onMouseMove={() => setI(idx)} onClick={() => run(a)}>
              <span>{a.label}</span>
              {a.hint && <kbd>{a.hint}</kbd>}
            </li>
          ))}
          {list.length === 0 && <li className="none">{labels.noResult}</li>}
        </ul>
        <p className="palette-foot">{labels.hint}</p>
      </div>
    </dialog>
  )
}
