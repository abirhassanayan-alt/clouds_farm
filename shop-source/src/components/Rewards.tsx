import { useRef, useState } from 'react'
import { Gift, ImagePlus } from 'lucide-react'
import { Pill, Reveal, useToast } from './ui'
import { readImage } from '../lib/image'
import { useLang } from '../lib/lang'
import { hrefOf } from '../lib/router'
import { submitProof } from '../store/actions'
import { useStore } from '../store/store'
import type { Submission } from '../store/types'

const tone = (s: Submission['status']) => (s === 'Approved' ? 'green' : s === 'Rejected' ? 'red' : 'amber')

/** Approved customer photos, shown under the farm gallery. */
export function MomentsGallery() {
  const { t } = useLang()
  const { db, me } = useStore()
  const list = db.submissions.filter((s) => s.kind === 'moment' && s.status === 'Approved').slice(0, 12)
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
      <Reveal><p className="eyebrow">{t('Customer moments', 'গ্রাহকদের সুন্দর মুহূর্ত')}</p></Reveal>
      {list.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {list.map((s, i) => (
            <Reveal key={s.id} delay={(i % 4) * 0.06}>
              <figure>
                <img src={s.image} alt={s.caption || s.name} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                <figcaption className="mt-2 text-sm text-char/75"><span className="font-semibold text-forest">{s.name}</span>{s.caption ? ` · ${s.caption}` : ''}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}
      <p className="mt-6 max-w-xl text-char/70">{t('Took a lovely photo at Clouds Farm or with our fruits? Share it. If we feature it, you get a discount coupon.', 'ক্লাউডস ফার্মে বা আমাদের ফলের সাথে সুন্দর ছবি তুলেছেন? পাঠান। আমরা দেখালে আপনি ডিসকাউন্ট কুপন পাবেন।')}</p>
      <a href={hrefOf(me ? 'account' : 'login')} className="btn btn-ghost mt-4 inline-flex"><ImagePlus size={16} />{t('Share your moment', 'আপনার মুহূর্ত পাঠান')}</a>
    </section>
  )
}

function SubmitBox({ kind }: { kind: 'moment' | 'social' }) {
  const { t, l } = useLang()
  const { me, run } = useStore()
  const toast = useToast()
  const [img, setImg] = useState('')
  const [cap, setCap] = useState('')
  const [err, setErr] = useState('')
  const file = useRef<HTMLInputElement>(null)
  if (!me) return null
  const pick = async (f?: File) => {
    if (!f) return
    setErr('')
    try { setImg(await readImage(f, 900)) } catch { setErr(t('Could not read that photo. Try a JPG or PNG.', 'ছবিটি পড়া যায়নি। JPG বা PNG দিন।')) }
  }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const r = run((d) => submitProof(d, { customerId: me.id, kind, image: img, caption: cap }))
    if (r.ok) { setImg(''); setCap(''); if (file.current) file.current.value = ''; toast(t('Sent! You get a coupon once the farm approves it.', 'পাঠানো হয়েছে! ফার্ম অনুমোদন করলে কুপন পাবেন।')) } else setErr(l(r.error))
  }
  const social = kind === 'social'
  return (
    <form onSubmit={send} className="card space-y-3 p-5">
      <p className="font-semibold text-forest">{social ? t('Posted about us on social media?', 'সোশ্যাল মিডিয়ায় আমাদের নিয়ে পোস্ট করেছেন?') : t('Share a beautiful moment', 'একটি সুন্দর মুহূর্ত পাঠান')}</p>
      <p className="text-sm text-char/70">{social ? t('Upload a screenshot of your post or story about Clouds Farm. 5% coupon after approval.', 'ক্লাউডস ফার্ম নিয়ে আপনার পোস্ট বা স্টোরির স্ক্রিনশট দিন। অনুমোদনের পর ৫% কুপন।') : t('Upload your photo from the farm or with our fruits. It appears in our gallery after approval, and you get a coupon.', 'ফার্ম বা আমাদের ফলের সাথে তোলা ছবি দিন। অনুমোদনের পর গ্যালারিতে দেখা যাবে, আর আপনি কুপন পাবেন।')}</p>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id={'f-' + kind} onChange={(e) => void pick(e.target.files?.[0])} />
      <label htmlFor={'f-' + kind} className="btn btn-ghost cursor-pointer"><ImagePlus size={16} />{img ? t('Change photo', 'ছবি বদলান') : t('Choose photo', 'ছবি বেছে নিন')}</label>
      {img && <img src={img} alt="" className="max-h-48 rounded-xl" />}
      <input className="input" maxLength={200} value={cap} onChange={(e) => setCap(e.target.value)} placeholder={social ? t('Link to your post (optional)', 'পোস্টের লিংক (ঐচ্ছিক)') : t('A short note (optional)', 'ছোট একটি নোট (ঐচ্ছিক)')} />
      {err && <p role="alert" className="text-sm text-terra">{err}</p>}
      <button className="btn btn-primary" disabled={!img}>{t('Submit for approval', 'অনুমোদনের জন্য পাঠান')}</button>
    </form>
  )
}

export function RewardsTab() {
  const { t, date } = useLang()
  const { db, me } = useStore()
  if (!me) return null
  const coupons = db.coupons.filter((c) => c.customerId === me.id)
  const subs = db.submissions.filter((s) => s.customerId === me.id)
  const reasonL = (r: string) => (r === 'review' ? t('Review', 'রিভিউ') : r === 'moment' ? t('Farm photo', 'ফার্মের ছবি') : t('Social post', 'সোশ্যাল পোস্ট'))
  return (
    <div className="space-y-6">
      <div className="card p-5">
        <p className="flex items-center gap-2 font-semibold text-forest"><Gift size={18} />{t('Your coupons', 'আপনার কুপন')}</p>
        <p className="mt-1 text-sm text-char/70">{t('Earn a 5% coupon when the farm approves your review, your farm photo, or your social-media post. One coupon works on one order, and only one coupon per order.', 'রিভিউ, ফার্মের ছবি বা সোশ্যাল পোস্ট অনুমোদন হলে ৫% কুপন পাবেন। একটি কুপন একটি অর্ডারে চলবে, আর এক অর্ডারে একটিই কুপন।')}</p>
        {coupons.length === 0 ? <p className="mt-3 text-sm text-char/55">{t('No coupons yet.', 'এখনো কোনো কুপন নেই।')}</p> : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {coupons.map((c) => (
              <li key={c.id} className={`rounded-xl border border-dashed p-3 ${c.used ? 'border-char/20 opacity-60' : 'border-terra'}`}>
                <div className="flex items-center justify-between"><span className="font-display text-2xl text-forest">{c.pct}%</span><Pill tone={c.used ? 'gray' : 'green'}>{c.used ? t('Used', 'ব্যবহৃত') : t('Available', 'ব্যবহারযোগ্য')}</Pill></div>
                <p className="mt-1 text-xs text-char/60">{c.code} · {reasonL(c.reason)} · {date(c.date)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <SubmitBox kind="moment" />
      <SubmitBox kind="social" />
      {subs.length > 0 && (
        <ul className="space-y-3">
          {subs.map((s) => (
            <li key={s.id} className="card flex items-center gap-3 p-3">
              <img src={s.image} alt="" className="h-16 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-forest">{s.kind === 'moment' ? t('Farm photo', 'ফার্মের ছবি') : t('Social post', 'সোশ্যাল পোস্ট')}</p><p className="truncate text-xs text-char/60">{s.caption || date(s.date)}</p></div>
              <Pill tone={tone(s.status)}>{s.status === 'Approved' ? t('Approved', 'অনুমোদিত') : s.status === 'Rejected' ? t('Rejected', 'প্রত্যাখ্যাত') : t('Waiting', 'অপেক্ষায়')}</Pill>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
