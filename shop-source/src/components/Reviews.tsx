import { useState } from 'react'
import { Star } from 'lucide-react'
import { Pill, Reveal, useToast } from './ui'
import { useLang } from '../lib/lang'
import { hrefOf } from '../lib/router'
import { submitReview } from '../store/actions'
import { useStore } from '../store/store'
import type { Review } from '../store/types'

export function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5 text-terra" role="img" aria-label={`${n} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} fill={i <= n ? 'currentColor' : 'none'} strokeWidth={1.6} />)}
    </span>
  )
}

export function ReviewsSection() {
  const { t, date } = useLang()
  const { db, me } = useStore()
  const list = db.reviews.filter((r) => r.status === 'Approved').slice(0, 6)
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Reveal><p className="eyebrow">{t('Reviews', 'রিভিউ')}</p></Reveal>
      <Reveal delay={0.05}><h2 className="mt-3 text-4xl text-forest md:text-5xl">{t('What our customers say', 'গ্রাহকরা যা বলেন')}</h2></Reveal>
      {list.length === 0 ? (
        <p className="mt-6 text-char/70">{t('No reviews yet. Be the first to share your experience.', 'এখনো কোনো রিভিউ নেই। আপনার অভিজ্ঞতা জানানোর প্রথম মানুষ হোন।')}</p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {list.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 0.08}>
              <figure className="card h-full p-5">
                <Stars n={r.rating} />
                <blockquote className="mt-3 text-char/85">{r.text}</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-forest">{r.name}<span className="ml-2 font-normal text-char/55">{date(r.date)}</span></figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}
      <a href={hrefOf(me ? 'account' : 'login')} className="btn btn-ghost mt-8 inline-flex">{t('Write a review', 'রিভিউ লিখুন')}</a>
    </section>
  )
}

export function ReviewTab() {
  const { t, date } = useLang()
  const { db, me, run } = useStore()
  const toast = useToast()
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  if (!me) return null
  const mine = db.reviews.filter((r) => r.customerId === me.id)
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const r = run((d) => submitReview(d, { customerId: me.id, rating, text }))
    if (r.ok) { setText(''); setRating(5); toast(t('Thank you! After the farm approves it, your review is shown and you get a 5% coupon.', 'ধন্যবাদ! ফার্ম অনুমোদন করলে রিভিউ দেখা যাবে আর আপনি ৫% কুপন পাবেন।')) } else toast(r.error, 'err')
  }
  const tone = (s: Review['status']) => (s === 'Approved' ? 'green' : s === 'Rejected' ? 'red' : 'amber')
  const label = (s: Review['status']) => (s === 'Approved' ? t('Approved', 'অনুমোদিত') : s === 'Rejected' ? t('Rejected', 'প্রত্যাখ্যাত') : t('Waiting for approval', 'অনুমোদনের অপেক্ষায়'))
  return (
    <div className="space-y-6">
      <form onSubmit={send} className="card space-y-4 p-5">
        <p className="font-semibold text-forest">{t('Write a review', 'রিভিউ লিখুন')}</p>
        <div role="radiogroup" aria-label={t('Rating', 'রেটিং')} className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i}`} onClick={() => setRating(i)} className="grid h-11 w-11 place-items-center rounded-full bg-transparent text-terra">
              <Star size={26} fill={i <= rating ? 'currentColor' : 'none'} strokeWidth={1.6} />
            </button>
          ))}
        </div>
        <textarea className="input min-h-[110px]" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('How were the fruits or the farm visit?', 'ফল বা ফার্ম ভ্রমণ কেমন লেগেছে?')} required />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-char/55">{text.length}/500</span>
          <button className="btn btn-primary">{t('Submit for approval', 'অনুমোদনের জন্য পাঠান')}</button>
        </div>
      </form>
      {mine.length > 0 && (
        <ul className="space-y-3">
          {mine.map((r) => (
            <li key={r.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><Stars n={r.rating} /><Pill tone={tone(r.status)}>{label(r.status)}</Pill></div>
              <p className="mt-2 text-char/85">{r.text}</p>
              <p className="mt-1 text-xs text-char/55">{date(r.date)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
