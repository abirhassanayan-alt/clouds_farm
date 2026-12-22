import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useLang } from '../lib/lang'
import { navigate } from '../lib/router'
import { placeOrder, todayLocal, effAvail, discountFor, lineTotal } from '../store/actions'
import { useStore } from '../store/store'
import type { Order, Product } from '../store/types'
import { Invoice } from './Invoice'
import { Field, Modal, useToast } from './ui'

export function CheckoutModal({ product, qty, onClose }: { product: Product | null; qty: number; onClose: () => void }) {
  const { t, l } = useLang()
  return (
    <Modal open={!!product} onClose={onClose} title={product ? (product.category === 'tour' ? t('Book', 'বুকিং') : effAvail(product) === 'preorder' ? t('Pre-order', 'প্রি-অর্ডার') : t('Order', 'অর্ডার')) + ' · ' + l(product.name) : ''}>
      {product && <Body key={product.id} product={product} qty={qty} onClose={onClose} />}
    </Modal>
  )
}

function Body({ product, qty, onClose }: { product: Product; qty: number; onClose: () => void }) {
  const { t, l, money, num } = useLang()
  const { me, run, db } = useStore()
  const toast = useToast()
  const tour = product.category === 'tour'
  const [address, setAddress] = useState(me?.address ?? '')
  const [date, setDate] = useState('')
  const [payment, setPayment] = useState<'Wallet' | 'Cash'>('Cash')
  const [error, setError] = useState('')
  const [done, setDone] = useState<Order | null>(null)
  const base = discountFor(product, me)
  const coupons = (me ? db.coupons.filter((c) => c.customerId === me.id && !c.used) : []).sort((a, b) => b.pct - a.pct)
  const [couponId, setCouponId] = useState<string | undefined>(undefined)   // undefined = best available, '' = none
  const cp = couponId === '' ? undefined : coupons.find((c) => c.id === (couponId ?? coupons[0]?.id))
  const useCp = !!cp && cp.pct > base
  const pct = useCp ? (cp?.pct ?? 0) : base
  const total = lineTotal(product.price, qty, pct)

  if (!me) {
    return (
      <div>
        <p className="text-[15px] text-char/80">{t('Please log in or create an account to continue. Your wallet and orders live in your account.', 'এগিয়ে যেতে লগইন বা অ্যাকাউন্ট তৈরি করুন। আপনার ওয়ালেট ও অর্ডার অ্যাকাউন্টে থাকে।')}</p>
        <button className="btn btn-primary mt-5 w-full" onClick={() => { onClose(); navigate('login') }}>{t('Log in / Sign up', 'লগইন / সাইন আপ')}</button>
      </div>
    )
  }
  if (me.blocked) return <p className="rounded-xl bg-terra/10 p-4 text-sm text-terra">{t('This account is blocked. Please contact the farm.', 'এই অ্যাকাউন্ট ব্লক করা আছে। ফার্মের সাথে যোগাযোগ করুন।')}</p>
  if (done) {
    return (
      <div>
        <p className="mb-4 flex items-center gap-2 font-semibold text-forest"><CheckCircle2 size={20} />{tour ? t('Booking received', 'বুকিং গ্রহণ করা হয়েছে') : t('Order received', 'অর্ডার গ্রহণ করা হয়েছে')}</p>
        <Invoice o={done} />
        <div className="mt-4 flex gap-2">
          <button className="btn btn-ghost flex-1" onClick={onClose}>{t('Close', 'বন্ধ করুন')}</button>
          <button className="btn btn-primary flex-1" onClick={() => { onClose(); navigate('account') }}>{t('My orders', 'আমার অর্ডার')}</button>
        </div>
      </div>
    )
  }
  const short = payment === 'Wallet' && me.balance < total
  const submit = () => {
    setError('')
    const r = run((d) => placeOrder(d, { customerId: me.id, productId: product.id, qty, payment, address, visitDate: date, couponId: useCp ? cp?.id : undefined }))
    if (r.ok) { setDone(r.data); toast(t('Done!', 'সম্পন্ন!')) } else setError(l(r.error))
  }
  const cashLabel = tour ? t('Pay cash at the farm', 'ফার্মে ক্যাশে পরিশোধ') : t('Cash on Delivery', 'ক্যাশ অন ডেলিভারি')
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit() }} className="space-y-4">
      <div className="rounded-xl bg-white p-4 text-sm">
        <div className="flex justify-between gap-3"><span>{l(product.name)} × {num(qty)}</span><span className="font-semibold">{money(total)}</span></div>
        <p className="mt-1 text-char/60">{money(product.price)} {l(product.unit)}{pct > 0 && ` · ${t('Discount', 'ছাড়')} ${num(pct)}%${useCp ? t(' (coupon)', ' (কুপন)') : (me?.discount ?? 0) > 0 && pct === me?.discount ? t(' (this order only)', ' (শুধু এই অর্ডারে)') : ''}`}{effAvail(product) === 'preorder' && ` · ${t('Pre-order', 'প্রি-অর্ডার')}`}</p>
      </div>
      {tour ? (
        <Field label={t('Visit date', 'ভ্রমণের তারিখ')}><input type="date" className="input" min={todayLocal()} value={date} onChange={(e) => setDate(e.target.value)} required /></Field>
      ) : (
        <Field label={t('Delivery address', 'ডেলিভারি ঠিকানা')}><textarea className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} required /></Field>
      )}
      <fieldset>
        <legend className="label">{t('Payment', 'পেমেন্ট')}</legend>
        <div className="grid gap-2">
          {([['Cash', cashLabel], ['Wallet', `${t('Wallet', 'ওয়ালেট')} · ${money(me.balance)}`]] as const).map(([v, label]) => (
            <label key={v} className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-medium ${payment === v ? 'border-forest bg-forest/5' : 'border-forest/15 bg-white'}`}>
              <input type="radio" name="pay" checked={payment === v} onChange={() => setPayment(v)} className="accent-forest" />{label}
            </label>
          ))}
        </div>
        {short && (
          <p className="mt-2 text-sm text-terra">{t('Not enough balance.', 'ব্যালেন্স যথেষ্ট নয়।')} <button type="button" className="font-semibold underline" onClick={() => { onClose(); navigate('account') }}>{t('Top up wallet', 'ওয়ালেট টপ-আপ')}</button></p>
        )}
      </fieldset>
      {error && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{error}</p>}
      {coupons.length > 0 && (
        <Field label={t('Coupon (one per order)', 'কুপন (প্রতি অর্ডারে একটি)')} hint={cp && !useCp ? t('Your current discount is already as good or better, so this coupon is kept for later.', 'আপনার বর্তমান ছাড় এর সমান বা বেশি, তাই কুপনটি পরের জন্য থাকবে।') : undefined}>
          <select className="input" value={couponId ?? coupons[0].id} onChange={(e) => setCouponId(e.target.value)}>
            {coupons.map((c) => <option key={c.id} value={c.id}>{c.pct}% · {c.code}</option>)}
            <option value="">{t('Do not use a coupon', 'কুপন ব্যবহার করব না')}</option>
          </select>
        </Field>
      )}
      <button type="submit" disabled={short} className="btn btn-primary w-full">{tour ? t('Confirm booking', 'বুকিং নিশ্চিত করুন') : t('Place order', 'অর্ডার করুন')} · {money(total)}</button>
    </form>
  )
}
