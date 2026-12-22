import { useState } from 'react'
import { Media } from '../components/Media'
import { CheckoutModal } from '../components/CheckoutModal'
import { PageHead, Pill, Reveal, Stepper } from '../components/ui'
import { productMedia } from '../data/farmMedia'
import { useLang } from '../lib/lang'
import { discountFor, effAvail, lineTotal } from '../store/actions'
import { useStore } from '../store/store'
import type { Product } from '../store/types'

export function ProductGrid({ category }: { category: 'fruit' | 'tour' }) {
  const { db } = useStore()
  const [sel, setSel] = useState<{ p: Product; qty: number } | null>(null)
  const items = db.products.filter((p) => p.category === category)
  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 0.08}><Card p={p} onGo={(qty) => setSel({ p, qty })} /></Reveal>)}
        {items.length === 0 && <p className="text-char/60">—</p>}
      </div>
      <CheckoutModal product={sel?.p ?? null} qty={sel?.qty ?? 1} onClose={() => setSel(null)} />
    </>
  )
}

function Card({ p, onGo }: { p: Product; onGo: (qty: number) => void }) {
  const { t, l, money, num } = useLang()
  const [qty, setQty] = useState(1)
  const { me } = useStore()
  const pct = discountFor(p, me)
  const a = effAvail(p)
  const tour = p.category === 'tour'
  const max = tour ? 50 : 99
  const cta = a === 'soldout' ? t('Sold out', 'স্টক নেই') : tour ? t('Book now', 'বুক করুন') : a === 'preorder' ? t('Pre-order', 'প্রি-অর্ডার') : t('Order', 'অর্ডার')
  return (
    <article className="flex h-full flex-col">
      <Media item={productMedia(p)} ratio={tour ? 'video' : 'portrait'} className="rounded-2xl" />
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={a === 'available' ? 'green' : a === 'preorder' ? 'terra' : 'gray'}>{a === 'available' ? t('Available', 'পাওয়া যাচ্ছে') : a === 'preorder' ? t('Pre-order', 'প্রি-অর্ডার') : t('Sold out', 'স্টক নেই')}</Pill>
          <span className="text-sm text-char/60">{t('Season', 'মৌসুম')}: {l(p.season)}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <h2 className="text-3xl text-forest">{l(p.name)}</h2>
          <p className="shrink-0 text-right text-lg font-semibold">{pct > 0 && <s className="mr-1.5 text-sm font-normal text-char/45">{money(p.price)}</s>}{money(Math.round(p.price * (100 - pct) / 100))} <span className="text-sm font-normal text-char/60">{l(p.unit)}</span>{pct > 0 && <span className="block text-xs font-semibold text-terra">{t(`${num(pct)}% off`, `${num(pct)}% ছাড়`)}</span>}</p>
        </div>
        {p.note && <p className="mt-1 text-sm font-semibold text-terra">{l(p.note)}</p>}
        <p className="mt-2 flex-1 text-char/70">{l(p.desc)}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <Stepper value={qty} onChange={setQty} max={max} label={tour ? t('Persons', 'জন') : t('Quantity', 'পরিমাণ')} />
          <span className="font-semibold text-forest">{money(lineTotal(p.price, qty, pct))}</span>
        </div>
        <button className="btn btn-primary mt-3 w-full" disabled={a === 'soldout'} onClick={() => onGo(qty)}>{cta}</button>
        {tour && <p className="sr-only">{num(qty)}</p>}
      </div>
    </article>
  )
}

export function Fruits() {
  const { t } = useLang()
  return (
    <>
      <PageHead eyebrow={t('Harvest', 'ফসল')} title={t('Fruits & Harvest', 'ফল ও ফসল')} sub={t('Mango, litchi and papaya from our orchard. Pay from your wallet or by cash on delivery.', 'আমাদের বাগানের আম, লিচু ও পেঁপে। ওয়ালেট বা ক্যাশ অন ডেলিভারিতে পরিশোধ করুন।')} />
      <ProductGrid category="fruit" />
    </>
  )
}
