import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, children, close, busy }: {
  title: string, children: ReactNode, close: () => void, busy: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="paper" ref={ref} aria-labelledby="dialog-title"
    onCancel={e => { e.preventDefault(); if (!busy) close() }}>
    <button className="icon close" type="button" onClick={close} disabled={busy} aria-label="Zatvori"><X /></button>
    <h2 id="dialog-title">{title}</h2>
    {children}
  </dialog>
}
