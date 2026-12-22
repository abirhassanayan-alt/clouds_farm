import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import { useLang, type L } from '../lib/lang'
import type { OrderStatus } from '../store/types'

export const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }} transition={{ duration: 0.6, ease, delay }}>
      {children}
    </motion.div>
  )
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const { t } = useLang()
  // Callers pass a new onClose function on every render. Keep it in a ref so typing in a field does not re-run the
  // effect below, which used to pull focus back to the dialog and scroll the page on every keystroke.
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current() }
    window.addEventListener('keydown', onKey)
    box.current?.focus({ preventScroll: true })
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center bg-forest/60 p-0 sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
          <motion.div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.28, ease }}
            className={`max-h-[92vh] max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-2xl outline-none sm:rounded-3xl sm:p-7 ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-2xl text-forest">{title}</h2>
              <button onClick={onClose} aria-label={t('Close', 'বন্ধ করুন')} className="-mr-2 -mt-1 grid h-11 w-11 place-items-center rounded-full hover:bg-forest/10"><X size={20} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type ToastItem = { id: number; text: string; kind: 'ok' | 'err' }
const ToastCtx = createContext<{ toast: (m: string | L, kind?: 'ok' | 'err') => void } | null>(null)
export function ToastProvider({ children }: { children: ReactNode }) {
  const { l } = useLang()
  const [items, setItems] = useState<ToastItem[]>([])
  const idRef = useRef(0)
  const toast = useCallback((m: string | L, kind: 'ok' | 'err' = 'ok') => {
    const id = ++idRef.current
    setItems((x) => [...x, { id, text: typeof m === 'string' ? m : l(m), kind }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4000)
  }, [l])
  useEffect(() => { const h = (e: Event) => toast((e as CustomEvent<L>).detail, 'err'); window.addEventListener('cf-sync-error', h); return () => window.removeEventListener('cf-sync-error', h) }, [toast])
  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {items.map((i) => (
            <motion.div key={i.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
              className={`pointer-events-auto max-w-md rounded-full px-5 py-3 text-sm font-medium shadow-lg ${i.kind === 'ok' ? 'bg-forest text-cream' : 'bg-terra text-white'}`}>
              {i.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}
export function useToast() {
  const v = useContext(ToastCtx)
  if (!v) throw new Error('ToastProvider missing')
  return v.toast
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-char/55">{hint}</span>}
    </label>
  )
}

export function Stepper({ value, onChange, min = 1, max = 99, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  const { num } = useLang()
  return (
    <div className="inline-flex items-center rounded-full border border-forest/25" role="group" aria-label={label}>
      <button type="button" aria-label="−" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-forest/5 disabled:opacity-30"><Minus size={16} /></button>
      <span className="min-w-[2.5rem] text-center text-[15px] font-semibold tabular-nums" aria-live="polite">{num(value)}</span>
      <button type="button" aria-label="+" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-forest/5 disabled:opacity-30"><Plus size={16} /></button>
    </div>
  )
}

const TONES: Record<string, string> = {
  green: 'bg-forest/10 text-forest', terra: 'bg-terra/10 text-terra', gray: 'bg-char/10 text-char/70', amber: 'bg-amber-100 text-amber-800', red: 'bg-red-100 text-red-700',
}
export function Pill({ tone = 'green', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]}`}>{children}</span>
}

export const STATUS_L: Record<OrderStatus, L> = {
  Pending: { en: 'Pending', bn: 'পেন্ডিং' }, Confirmed: { en: 'Confirmed', bn: 'নিশ্চিত' },
  Delivered: { en: 'Delivered', bn: 'ডেলিভারড' }, Cancelled: { en: 'Cancelled', bn: 'বাতিল' },
}
export const STATUS_TONE: Record<OrderStatus, keyof typeof TONES> = { Pending: 'amber', Confirmed: 'green', Delivered: 'gray', Cancelled: 'red' }
export function StatusPill({ s }: { s: OrderStatus }) {
  const { l } = useLang()
  return <Pill tone={STATUS_TONE[s]}>{l(STATUS_L[s])}</Pill>
}

export function Confirm({ open, onClose, onYes, title, body, yes }: { open: boolean; onClose: () => void; onYes: () => void; title: string; body: string; yes: string }) {
  const { t } = useLang()
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-[15px] text-char/80">{body}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn btn-ghost" onClick={onClose}>{t('Cancel', 'না')}</button>
        <button className="btn btn-terra" onClick={() => { onYes(); onClose() }}>{yes}</button>
      </div>
    </Modal>
  )
}

export function PageHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-32 md:pt-40">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 text-4xl leading-tight text-forest md:text-6xl">{title}</h1>
      {sub && <p className="mt-4 max-w-2xl text-lg text-char/70">{sub}</p>}
    </div>
  )
}
