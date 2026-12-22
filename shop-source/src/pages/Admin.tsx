import { useState } from 'react'
import { useEffect, useRef } from 'react'
import { Stars } from '../components/Reviews'
import { Check, ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { Confirm, Field, Modal, PageHead, Pill, StatusPill, STATUS_L, useToast } from '../components/ui'
import { editableImages, imageKeys, type ImageKey } from '../data/farmMedia'
import { readImage } from '../lib/image'
import { applyTheme, colorTemplates, defaultColors, hexOk } from '../lib/theme'
import { navigate } from '../lib/router'
import { useLang } from '../lib/lang'
import { addGalleryImage, adminAdjust, removeGalleryImage, setColors, setSiteImage, deleteProduct, deleteReview, deleteSubmission, effAvail, resolveReview, resolveSubmission, resolveTopUp, setBlocked, setCustomerDiscount, adminResetPassword, setOrderStatus, upsertProduct, addOrderNote, removeOrderDiscount } from '../store/actions'
import { useStore } from '../store/store'
import type { Availability, Colors, Customer, Order, OrderStatus, Product } from '../store/types'

export function Admin() {
  const { t } = useLang()
  const { isAdmin, adminLogin } = useStore()
  const [u, setU] = useState(''); const [p, setP] = useState(''); const [err, setErr] = useState('')
  if (!isAdmin) {
    const go = async (e: React.FormEvent) => {
      e.preventDefault()
      const r = await adminLogin(u, p)
      if (!r.ok) setErr(r.wait ? t(`Too many attempts. Try again in ${r.wait}s.`, `অনেকবার চেষ্টা হয়েছে। ${r.wait} সেকেন্ড পরে আবার চেষ্টা করুন।`) : t('Wrong username or password.', 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।'))
    }
    return (
      <>
        <PageHead eyebrow="Clouds Farm (ক্লাউডস ফার্ম)" title={t('Admin login', 'অ্যাডমিন লগইন')} />
        <form onSubmit={go} className="card mx-auto mb-24 max-w-md space-y-4 p-5">
          <Field label={t('Username', 'ইউজারনেম')}><input className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required /></Field>
          <Field label={t('Password', 'পাসওয়ার্ড')}><input className="input" type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required /></Field>
          {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
          <button className="btn btn-primary w-full">{t('Enter', 'প্রবেশ')}</button>
        </form>
      </>
    )
  }
  return <Panel />
}

function Panel() {
  const { t, money, num } = useLang()
  const { db, adminLogout, saveOk } = useStore()
  const [tab, setTab] = useState<'orders' | 'customers' | 'topups' | 'products' | 'reviews' | 'proofs' | 'site'>('orders')
  const pendO = db.orders.filter((o) => o.status === 'Pending').length
  const pendT = db.topups.filter((x) => x.status === 'Pending').length
  const pendR = db.reviews.filter((r) => r.status === 'Pending').length
  const newRep = db.orders.filter((o) => o.notes && o.notes[o.notes.length - 1]?.from === 'customer').length
  const pendP = db.submissions.filter((s) => s.status === 'Pending').length
  const revenue = db.orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)
  const stats: [string, string][] = [[t('Pending orders', 'পেন্ডিং অর্ডার'), num(pendO)], [t('Pending top-ups', 'পেন্ডিং টপ-আপ'), num(pendT)], [t('Customers', 'গ্রাহক'), num(db.customers.length)], [t('Booked value', 'মোট মূল্য'), money(revenue)]]
  const tabs = [['orders', t('Orders & Bookings', 'অর্ডার ও বুকিং') + (newRep ? ` ✉${num(newRep)}` : '')], ['customers', t('Customers', 'গ্রাহক')], ['topups', t('Top-ups', 'টপ-আপ')], ['products', t('Fruits & Tours', 'ফল ও ট্যুর')], ['reviews', t('Reviews', 'রিভিউ') + (pendR ? ` (${num(pendR)})` : '')], ['proofs', t('Photos & Posts', 'ছবি ও পোস্ট') + (pendP ? ` (${num(pendP)})` : '')], ['site', t('Photos & Colours', 'ছবি ও রং')]] as const
  return (
    <>
      <PageHead eyebrow="Clouds Farm (ক্লাউডস ফার্ম)" title={t('Admin panel', 'অ্যাডমিন প্যানেল')} />
      <div className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([k, v]) => <div key={k} className="card p-4"><p className="text-xs text-char/60">{k}</p><p className="mt-1 font-display text-3xl text-forest">{v}</p></div>)}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist">{tabs.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`btn shrink-0 ${tab === k ? 'btn-primary' : 'btn-ghost'}`}>{label}</button>)}</div>
          <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => navigate('')}>{t('View website', 'ওয়েবসাইট দেখুন')}</button><button className="btn btn-ghost" onClick={adminLogout}>{t('Log out', 'লগআউট')}</button></div>
        </div>
        {!saveOk && <p role="alert" className="mt-4 rounded-xl bg-terra/10 p-3 text-sm text-terra">{t('Browser storage is full, so recent changes may be lost on reload. Remove some photos.', 'ব্রাউজারের স্টোরেজ ভরে গেছে, তাই রিলোডে সাম্প্রতিক পরিবর্তন হারাতে পারে। কিছু ছবি সরান।')}</p>}
        <div className="mt-6">{tab === 'orders' ? <Orders /> : tab === 'customers' ? <Customers /> : tab === 'topups' ? <TopUps /> : tab === 'products' ? <Products /> : tab === 'reviews' ? <ReviewsAdmin /> : tab === 'proofs' ? <ProofsAdmin /> : <SiteTab />}</div>
      </div>
    </>
  )
}

function Orders() {
  const { t, l, money, num, date } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [pending, setPending] = useState<{ o: Order; s: OrderStatus } | null>(null)
  const [msg, setMsg] = useState<Order | null>(null)
  const [txt, setTxt] = useState('')
  const [merr, setMerr] = useState('')
  const [rd, setRd] = useState<Order | null>(null)
  const live = msg ? db.orders.find((x) => x.id === msg.id) ?? msg : null
  const sendNote = (e: React.FormEvent) => { e.preventDefault(); if (!msg) return; const r = run((d) => addOrderNote(d, msg.id, txt)); if (r.ok) { setTxt(''); setMerr(''); toast(t('Message sent to the customer', 'গ্রাহককে বার্তা পাঠানো হয়েছে')) } else setMerr(l(r.error)) }
  const dropDiscount = (o: Order) => { const r = run((d) => removeOrderDiscount(d, o.id)); if (r.ok) toast(t('Discount removed', 'ছাড় বাতিল হয়েছে')); else toast(r.error, 'err'); setRd(null) }
  const apply = (o: Order, s: OrderStatus) => { const r = run((d) => setOrderStatus(d, o.id, s, { admin: true })); if (r.ok) toast(t('Status updated', 'স্ট্যাটাস আপডেট হয়েছে')); else toast(r.error, 'err') }
  if (!db.orders.length) return <div className="card p-6 text-char/60">{t('No orders yet.', 'এখনো কোনো অর্ডার নেই।')}</div>
  return (
    <>
      <ul className="space-y-3">
        {db.orders.map((o) => {
          const closed = o.status === 'Cancelled' || o.status === 'Delivered'
          const opts: OrderStatus[] = o.status === 'Pending' ? ['Pending', 'Confirmed', 'Delivered', 'Cancelled'] : o.status === 'Confirmed' ? ['Confirmed', 'Delivered', 'Cancelled'] : [o.status]
          return (
            <li key={o.id} className="card grid gap-3 p-4 md:grid-cols-[1.2fr_1.5fr_auto_auto] md:items-center">
              <div><p className="font-semibold text-forest">{o.id}</p><p className="text-xs text-char/55">{date(o.date)} · {o.kind === 'booking' ? t('Booking', 'বুকিং') : t('Order', 'অর্ডার')}</p></div>
              <div className="text-sm"><p className="font-medium">{o.customerName} · {o.phone}</p><p className="text-char/70">{l(o.productName)} × {num(o.qty)} · {money(o.total)} · {o.payment === 'Wallet' ? t('Wallet', 'ওয়ালেট') : t('Cash', 'ক্যাশ')}{o.preorder ? ` · ${t('Pre-order', 'প্রি-অর্ডার')}` : ''}{o.refunded ? ` · ${t('Refunded', 'ফেরত')}` : ''}</p></div>
              <StatusPill s={o.status} />
              <select aria-label={t('Status', 'স্ট্যাটাস')} className="input !w-auto" disabled={closed} value={o.status} onChange={(e) => { const s = e.target.value as OrderStatus; if (s === 'Cancelled' && o.payment === 'Wallet') setPending({ o, s }); else apply(o, s) }}>
                {opts.map((s) => <option key={s} value={s}>{l(STATUS_L[s])}</option>)}
              </select>
              <div className="flex flex-wrap items-center gap-2 border-t border-forest/10 pt-3 md:col-span-full">
                {o.discountPct ? <Pill tone="terra">{t('Discount', 'ছাড়')} −{num(o.discountPct)}% · {o.discountSource === 'coupon' ? t('Coupon', 'কুপন') : o.discountSource === 'customer' ? t('Customer discount', 'গ্রাহক ছাড়') : o.discountSource === 'product' ? t('Product discount', 'পণ্য ছাড়') : t('Discount', 'ছাড়')} · {t('saved', 'সাশ্রয়')} {money(Math.round(o.unitPrice * o.qty) - o.total)}</Pill>
                  : o.discountWas ? <Pill tone="gray">{t('Discount removed', 'ছাড় বাতিল')} ({num(o.discountWas)}%)</Pill> : <span className="text-xs text-char/55">{t('No discount', 'ছাড় নেই')}</span>}
                {!!o.discountPct && (o.status === 'Pending' || o.status === 'Confirmed') && <button className="btn btn-ghost !px-4 !text-terra" onClick={() => setRd(o)}>{t('Remove discount', 'ছাড় বাতিল')}</button>}
                <button className="btn btn-ghost !px-4" onClick={() => { setMsg(o); setTxt(''); setMerr('') }}>{t('Message customer', 'গ্রাহককে বার্তা')}{o.notes?.length ? ` (${num(o.notes.length)})` : ''}</button>
                {o.notes && o.notes[o.notes.length - 1]?.from === 'customer' && <Pill tone="amber">{t('New reply from customer', 'গ্রাহকের নতুন উত্তর')}</Pill>}
              </div>
            </li>
          )
        })}
      </ul>
      <Modal open={!!live} onClose={() => setMsg(null)} title={live ? `${live.id} · ${t('Message to customer', 'গ্রাহককে বার্তা')}` : ''}>
        {live && (
          <div className="space-y-4">
            <p className="text-sm text-char/70">{t('The customer sees this under the order in their account. Use it for status updates, like "Packed, delivery tomorrow".', 'গ্রাহক নিজের অ্যাকাউন্টে অর্ডারের নিচে এটি দেখবেন। স্ট্যাটাস জানাতে লিখুন, যেমন "প্যাক হয়েছে, কাল ডেলিভারি"।')}</p>
            {(live.notes ?? []).length > 0 && <ul className="space-y-2">{(live.notes ?? []).map((n, i) => <li key={i} className={`rounded-xl p-3 text-sm ${n.from === 'customer' ? 'bg-forest/10' : 'bg-cream'}`}><p className="text-xs font-semibold text-terra">{n.from === 'customer' ? t('Customer', 'গ্রাহক') : t('Farm', 'ফার্ম')}</p><p>{n.text}</p><p className="mt-1 text-xs text-char/55">{date(n.date)}</p></li>)}</ul>}
            <form onSubmit={sendNote} className="space-y-3">
              <textarea className="input min-h-[90px]" maxLength={300} value={txt} onChange={(e) => setTxt(e.target.value)} required />
              {merr && <p role="alert" className="text-sm text-terra">{merr}</p>}
              <button className="btn btn-primary w-full">{t('Send', 'পাঠান')}</button>
            </form>
          </div>
        )}
      </Modal>
      <Confirm open={!!rd} onClose={() => setRd(null)} onYes={() => rd && dropDiscount(rd)} title={t('Remove this discount?', 'এই ছাড় বাতিল করবেন?')} body={rd ? t(`${rd.customerName} will pay ${money(Math.round(rd.unitPrice * rd.qty))} instead of ${money(rd.total)}.${rd.payment === 'Wallet' ? ' The difference is taken from their wallet.' : ''} The coupon or discount is not given back.`, `${rd.customerName} ${money(rd.total)} এর বদলে ${money(Math.round(rd.unitPrice * rd.qty))} দেবেন।${rd.payment === 'Wallet' ? ' পার্থক্য তাঁর ওয়ালেট থেকে কাটা হবে।' : ''} কুপন বা ছাড় ফেরত দেওয়া হবে না।`) : ''} yes={t('Remove discount', 'ছাড় বাতিল')} />
      <Confirm open={!!pending} onClose={() => setPending(null)} onYes={() => pending && apply(pending.o, pending.s)} title={t('Cancel and refund?', 'বাতিল ও ফেরত?')} body={pending ? t(`${money(pending.o.total)} will be refunded to ${pending.o.customerName}'s wallet.`, `${pending.o.customerName} এর ওয়ালেটে ${money(pending.o.total)} ফেরত যাবে।`) : ''} yes={t('Cancel & refund', 'বাতিল ও ফেরত')} />
    </>
  )
}

function Customers() {
  const { t, l, money, num, date } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [adj, setAdj] = useState<Customer | null>(null)
  const [led, setLed] = useState<string | null>(null)
  const [disc, setDisc] = useState<Customer | null>(null)
  const [rp, setRp] = useState<Customer | null>(null)
  const [rpv, setRpv] = useState('')
  const [dv, setDv] = useState('0')
  const [mode, setMode] = useState<'add' | 'deduct'>('add')
  const [amt, setAmt] = useState(''); const [why, setWhy] = useState(''); const [err, setErr] = useState('')
  const list = db.customers.filter((c) => (c.name + c.phone + c.email).toLowerCase().includes(q.trim().toLowerCase()))
  const cur = (c: Customer | null) => (c ? db.customers.find((x) => x.id === c.id) ?? c : null)
  const ledger = db.customers.find((c) => c.id === led) ?? null
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (!adj) return
    const r = run((d) => adminAdjust(d, adj.id, mode, Number(amt), why))
    if (r.ok) { setAdj(null); setAmt(''); setWhy(''); toast(t('Balance updated', 'ব্যালেন্স আপডেট হয়েছে')) } else setErr(l(r.error))
  }
  return (
    <>
      <div className="relative mb-4"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-char/50" /><input className="input !pl-10" placeholder={t('Search name, phone or email', 'নাম, ফোন বা ইমেইল খুঁজুন')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Search customers', 'গ্রাহক খুঁজুন')} /></div>
      <ul className="space-y-3">
        {list.map((c) => (
          <li key={c.id} className="card grid gap-3 p-4 md:grid-cols-[1.5fr_auto_auto_auto] md:items-center">
            <div><p className="font-semibold text-forest">{c.name}</p><p className="text-sm text-char/65">{c.phone}{c.email ? ` · ${c.email}` : ''}</p></div>
            <p className="text-sm text-char/70">{t('Orders', 'অর্ডার')}: {num(db.orders.filter((o) => o.customerId === c.id).length)}</p>
            <div className="flex items-center gap-2"><Pill tone={c.blocked ? 'red' : 'green'}>{c.blocked ? t('Blocked', 'ব্লকড') : t('Active', 'সক্রিয়')}</Pill><span className="font-semibold">{money(c.balance)}</span>{(c.discount ?? 0) > 0 && <Pill tone="terra">−{num(c.discount ?? 0)}%</Pill>}</div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-ghost !px-4" onClick={() => { setAdj(c); setMode('add'); setErr('') }}>± {t('Balance', 'ব্যালেন্স')}</button>
              <button className="btn btn-ghost !px-4" onClick={() => { setDisc(c); setDv(String(c.discount ?? 0)); setErr('') }}>{t('Discount', 'ছাড়')}</button>
              <button className="btn btn-ghost !px-4" onClick={() => { setRp(c); setRpv(''); setErr('') }}>{t('Reset password', 'পাসওয়ার্ড রিসেট')}</button>
              <button className="btn btn-ghost !px-4" onClick={() => setLed(c.id)}>{t('Ledger', 'খতিয়ান')}</button>
              <button className="btn btn-ghost !px-4" onClick={() => { const r = run((d) => setBlocked(d, c.id, !c.blocked)); if (!r.ok) toast(r.error, 'err') }}>{c.blocked ? t('Unblock', 'আনব্লক') : t('Block', 'ব্লক')}</button>
            </div>
          </li>
        ))}
        {!list.length && <li className="card p-6 text-char/60">{t('No customers found.', 'কোনো গ্রাহক পাওয়া যায়নি।')}</li>}
      </ul>
      <Modal open={!!adj} onClose={() => setAdj(null)} title={cur(adj) ? `${cur(adj)!.name} · ${money(cur(adj)!.balance)}` : ''}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">{(['add', 'deduct'] as const).map((m) => <button type="button" key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`btn ${mode === m ? 'btn-primary' : 'btn-ghost'}`}>{m === 'add' ? t('Add (+)', 'যোগ (+)') : t('Deduct (−)', 'কর্তন (−)')}</button>)}</div>
          <Field label={t('Amount (৳)', 'পরিমাণ (৳)')}><input className="input" inputMode="numeric" value={amt} onChange={(e) => setAmt(e.target.value.replace(/\D/g, ''))} required /></Field>
          <Field label={t('Reason / note', 'কারণ / নোট')}><input className="input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder={t('e.g. cash deposit, adjustment', 'যেমন: ক্যাশ জমা, সমন্বয়')} required /></Field>
          {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
          <button className="btn btn-primary w-full">{t('Apply', 'প্রয়োগ করুন')}</button>
        </form>
      </Modal>
      <Modal open={!!rp} onClose={() => setRp(null)} title={rp ? `${rp.name} · ${t('Reset password', 'পাসওয়ার্ড রিসেট')}` : ''}>
        <form onSubmit={(e) => { e.preventDefault(); setErr(''); if (!rp) return; const r = run((d) => adminResetPassword(d, rp.id, rpv)); if (r.ok) { setRp(null); toast(t('Password changed. Tell the customer the new password.', 'পাসওয়ার্ড বদলেছে। গ্রাহককে নতুন পাসওয়ার্ড জানিয়ে দিন।')) } else setErr(l(r.error)) }} className="space-y-4">
          <Field label={t('New password', 'নতুন পাসওয়ার্ড')} hint={t('At least 6 characters. Give it to the customer yourself; they can change it later in Profile.', 'কমপক্ষে ৬ অক্ষর। গ্রাহককে নিজে জানিয়ে দিন; তিনি পরে প্রোফাইল থেকে বদলাতে পারবেন।')}><input className="input" value={rpv} onChange={(e) => setRpv(e.target.value)} minLength={6} maxLength={64} autoComplete="off" required /></Field>
          {err && <p role="alert" className="text-sm text-terra">{err}</p>}
          <button className="btn btn-primary w-full">{t('Set new password', 'নতুন পাসওয়ার্ড সেট করুন')}</button>
        </form>
      </Modal>
      <Modal open={!!disc} onClose={() => setDisc(null)} title={disc ? `${disc.name} · ${t('Next-order discount', 'পরের অর্ডারের ছাড়')}` : ''}>
        <form onSubmit={(e) => { e.preventDefault(); setErr(''); if (!disc) return; const r = run((d) => setCustomerDiscount(d, disc.id, Number(dv))); if (r.ok) { setDisc(null); toast(t('Discount saved', 'ছাড় সংরক্ষিত')) } else setErr(l(r.error)) }} className="space-y-4">
          <Field label={t('Customer discount (%)', 'গ্রাহক ছাড় (%)')} hint={t('One-time: applies to this customer\'s NEXT order or booking only, then it resets to 0. (If a product also has a discount, the larger one is used.) 0 = none.', 'এককালীন: শুধু এই গ্রাহকের পরের একটি অর্ডার বা বুকিংয়ে প্রযোজ্য, তারপর নিজে থেকে ০ হয়ে যাবে। (পণ্যেও ছাড় থাকলে বড়টি প্রযোজ্য।) ০ = নেই।')}><input className="input" inputMode="numeric" value={dv} onChange={(e) => setDv(e.target.value.replace(/\D/g, ''))} required /></Field>
          {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
          <button className="btn btn-primary w-full">{t('Save', 'সংরক্ষণ')}</button>
        </form>
      </Modal>
      <Modal wide open={!!ledger} onClose={() => setLed(null)} title={ledger ? `${ledger.name} · ${t('Ledger', 'খতিয়ান')}` : ''}>
        {ledger && (
          <div className="space-y-5 text-sm">
            <p className="text-char/70">{ledger.phone}{ledger.email ? ` · ${ledger.email}` : ''}<br />{ledger.address || '—'}</p>
            <div><p className="label">{t('Transactions', 'লেনদেন')}</p>
              <ul className="divide-y divide-forest/10">{db.txns.filter((x) => x.customerId === ledger.id).map((x) => <li key={x.id} className="flex justify-between gap-3 py-2"><span>{l(x.note)} <span className="text-xs text-char/50">· {date(x.date)}</span></span><b className={x.type === 'credit' ? 'text-forest' : 'text-terra'}>{x.type === 'credit' ? '+' : '−'}{money(x.amount)}</b></li>)}</ul></div>
            <div><p className="label">{t('Orders & bookings', 'অর্ডার ও বুকিং')}</p>
              <ul className="divide-y divide-forest/10">{db.orders.filter((o) => o.customerId === ledger.id).map((o) => <li key={o.id} className="flex justify-between gap-3 py-2"><span>{o.id} · {l(o.productName)} × {num(o.qty)}</span><span className="flex items-center gap-2">{money(o.total)}<StatusPill s={o.status} /></span></li>)}</ul></div>
          </div>
        )}
      </Modal>
    </>
  )
}

function TopUps() {
  const { t, l, money, date } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const act = (id: string, ok: boolean) => { const r = run((d) => resolveTopUp(d, id, ok)); if (r.ok) toast(ok ? t('Approved. Wallet credited.', 'অনুমোদিত। ওয়ালেটে জমা হয়েছে।') : t('Rejected.', 'প্রত্যাখ্যাত।')); else toast(r.error, 'err') }
  if (!db.topups.length) return <div className="card p-6 text-char/60">{t('No top-up requests.', 'কোনো টপ-আপ অনুরোধ নেই।')}</div>
  const sorted = [...db.topups].sort((a, b) => Number(b.status === 'Pending') - Number(a.status === 'Pending'))
  return (
    <ul className="space-y-3">
      {sorted.map((x) => {
        const c = db.customers.find((y) => y.id === x.customerId)
        return (
          <li key={x.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="font-semibold text-forest">{c?.name ?? '—'} · {money(x.amount)}</p><p className="text-sm text-char/65">{x.method} · {x.refId} · {date(x.date)}</p></div>
            {x.status === 'Pending' ? (
              <div className="flex gap-2"><button className="btn btn-primary !px-4" onClick={() => act(x.id, true)}><Check size={16} />{t('Approve', 'অনুমোদন')}</button><button className="btn btn-ghost !px-4" onClick={() => act(x.id, false)}><X size={16} />{t('Reject', 'প্রত্যাখ্যান')}</button></div>
            ) : <Pill tone={x.status === 'Approved' ? 'green' : 'red'}>{x.status === 'Approved' ? t('Approved', 'অনুমোদিত') : t('Rejected', 'প্রত্যাখ্যাত')}</Pill>}
            <span className="sr-only">{l({ en: x.status, bn: x.status })}</span>
          </li>
        )
      })}
    </ul>
  )
}

function ProofsAdmin() {
  const { t, date } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [del, setDel] = useState<string | null>(null)
  const act = (id: string, ok: boolean) => { const r = run((d) => resolveSubmission(d, id, ok)); if (r.ok) toast(ok ? t('Approved. The customer got a coupon.', 'অনুমোদিত। গ্রাহক কুপন পেয়েছেন।') : t('Rejected.', 'প্রত্যাখ্যাত।')); else toast(r.error, 'err') }
  if (!db.submissions.length) return <div className="card p-6 text-char/60">{t('No customer photos or social-media screenshots yet.', 'এখনো গ্রাহকদের কোনো ছবি বা সোশ্যাল স্ক্রিনশট নেই।')}</div>
  const sorted = [...db.submissions].sort((a, b) => Number(b.status === 'Pending') - Number(a.status === 'Pending'))
  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {sorted.map((s) => (
          <li key={s.id} className="card p-4">
            <div className="flex items-center justify-between gap-2"><p className="font-semibold text-forest">{s.name}</p><Pill tone={s.kind === 'moment' ? 'green' : 'terra'}>{s.kind === 'moment' ? t('Farm photo → gallery', 'ফার্মের ছবি → গ্যালারি') : t('Social post', 'সোশ্যাল পোস্ট')}</Pill></div>
            <a href={s.image} target="_blank" rel="noreferrer"><img src={s.image} alt="" className="mt-3 max-h-72 w-full rounded-xl object-contain bg-cream2" /></a>
            {s.caption && <p className="mt-2 break-words text-sm text-char/80">{s.caption}</p>}
            <p className="mt-1 text-xs text-char/55">{date(s.date)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {s.status === 'Pending' ? (<><button className="btn btn-primary !px-4" onClick={() => act(s.id, true)}><Check size={16} />{t('Approve + coupon', 'অনুমোদন + কুপন')}</button><button className="btn btn-ghost !px-4" onClick={() => act(s.id, false)}><X size={16} />{t('Reject', 'প্রত্যাখ্যান')}</button></>)
                : <Pill tone={s.status === 'Approved' ? 'green' : 'red'}>{s.status === 'Approved' ? t('Approved', 'অনুমোদিত') : t('Rejected', 'প্রত্যাখ্যাত')}</Pill>}
              {s.status === 'Approved' && <button className="btn btn-ghost !px-4" onClick={() => act(s.id, false)}>{t('Hide', 'লুকান')}</button>}
              <button className="btn btn-ghost !px-4" aria-label={t('Delete', 'মুছুন')} onClick={() => setDel(s.id)}><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
      <Confirm open={!!del} onClose={() => setDel(null)} onYes={() => { if (del) run((d) => deleteSubmission(d, del)); setDel(null) }} title={t('Delete this item?', 'এটি মুছবেন?')} body={t('This cannot be undone.', 'এটি আর ফেরানো যাবে না।')} yes={t('Delete', 'মুছুন')} />
    </>
  )
}

function ReviewsAdmin() {
  const { t, date } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [del, setDel] = useState<string | null>(null)
  const act = (id: string, ok: boolean) => { const r = run((d) => resolveReview(d, id, ok)); if (r.ok) toast(ok ? t('Approved. It is now on the website.', 'অনুমোদিত। এখন ওয়েবসাইটে দেখা যাবে।') : t('Rejected.', 'প্রত্যাখ্যাত।')); else toast(r.error, 'err') }
  if (!db.reviews.length) return <div className="card p-6 text-char/60">{t('No reviews yet.', 'এখনো কোনো রিভিউ নেই।')}</div>
  const sorted = [...db.reviews].sort((a, b) => Number(b.status === 'Pending') - Number(a.status === 'Pending'))
  return (
    <>
      <ul className="space-y-3">
        {sorted.map((r) => (
          <li key={r.id} className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-forest">{r.name} <span className="ml-2"><Stars n={r.rating} size={14} /></span></p><span className="text-xs text-char/55">{date(r.date)}</span></div>
            <p className="mt-2 break-words text-char/85">{r.text}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {r.status === 'Pending' ? (<><button className="btn btn-primary !px-4" onClick={() => act(r.id, true)}><Check size={16} />{t('Approve + coupon', 'অনুমোদন + কুপন')}</button><button className="btn btn-ghost !px-4" onClick={() => act(r.id, false)}><X size={16} />{t('Reject', 'প্রত্যাখ্যান')}</button></>)
                : <Pill tone={r.status === 'Approved' ? 'green' : 'red'}>{r.status === 'Approved' ? t('Approved', 'অনুমোদিত') : t('Rejected', 'প্রত্যাখ্যাত')}</Pill>}
              {r.status === 'Approved' && <button className="btn btn-ghost !px-4" onClick={() => act(r.id, false)}>{t('Hide', 'লুকান')}</button>}
              <button className="btn btn-ghost !px-4" aria-label={t('Delete', 'মুছুন')} onClick={() => setDel(r.id)}><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
      <Confirm open={!!del} onClose={() => setDel(null)} onYes={() => { if (del) run((d) => deleteReview(d, del)); setDel(null) }} title={t('Delete review?', 'রিভিউ মুছবেন?')} body={t('This cannot be undone.', 'এটি আর ফেরানো যাবে না।')} yes={t('Delete', 'মুছুন')} />
    </>
  )
}

const blank = (): Product => ({ id: 'p-' + Date.now().toString(36), category: 'fruit', imageKey: 'mango', price: 100, stock: null, availability: 'available', name: { en: '', bn: '' }, desc: { en: '', bn: '' }, unit: { en: 'per kg', bn: 'প্রতি কেজি' }, season: { en: '', bn: '' } })
function Products() {
  const { t, l, money } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [ed, setEd] = useState<Product | null>(null)
  const [stock, setStock] = useState('')
  const [err, setErr] = useState('')
  const [del, setDel] = useState<Product | null>(null)
  const open = (p: Product) => { setEd(p); setStock(p.stock === null ? '' : String(p.stock)); setErr('') }
  const save = (e: React.FormEvent) => {
    e.preventDefault(); if (!ed) return
    const p = { ...ed, stock: stock.trim() === '' ? null : Number(stock) }
    const r = run((d) => upsertProduct(d, p))
    if (r.ok) { setEd(null); toast(t('Saved', 'সংরক্ষিত')) } else setErr(l(r.error))
  }
  const bi = (k: 'name' | 'desc' | 'unit' | 'season', label: string, area = false) => ed && (
    <div className="grid gap-3 sm:grid-cols-2">
      {(['en', 'bn'] as const).map((lg) => (
        <Field key={lg} label={`${label} (${lg === 'en' ? 'English' : 'বাংলা'})`}>
          {area ? <textarea className="input" rows={3} value={ed[k][lg]} onChange={(e) => setEd({ ...ed, [k]: { ...ed[k], [lg]: e.target.value } })} />
            : <input className="input" value={ed[k][lg]} onChange={(e) => setEd({ ...ed, [k]: { ...ed[k], [lg]: e.target.value } })} />}
        </Field>
      ))}
    </div>
  )
  return (
    <>
      <button className="btn btn-primary mb-4" onClick={() => open(blank())}><Plus size={16} />{t('Add fruit / tour', 'ফল / ট্যুর যোগ করুন')}</button>
      <ul className="space-y-3">
        {db.products.map((p) => {
          const a = effAvail(p)
          return (
            <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div><p className="font-semibold text-forest">{l(p.name)} <span className="text-xs font-normal text-char/55">· {p.category === 'tour' ? t('Tour', 'ট্যুর') : t('Fruit', 'ফল')}</span></p><p className="text-sm text-char/65">{money(p.price)} {l(p.unit)}{p.discount ? ` · −${p.discount}%` : ''} · {t('Stock', 'স্টক')}: {p.stock === null ? '∞' : p.stock}</p></div>
              <div className="flex items-center gap-2"><Pill tone={a === 'available' ? 'green' : a === 'preorder' ? 'terra' : 'gray'}>{a === 'available' ? t('Available', 'পাওয়া যাচ্ছে') : a === 'preorder' ? t('Pre-order', 'প্রি-অর্ডার') : t('Sold out', 'স্টক নেই')}</Pill>
                <button className="btn btn-ghost !px-4" aria-label={t('Edit', 'এডিট')} onClick={() => open(p)}><Pencil size={15} /></button>
                <button className="btn btn-ghost !px-4 !text-terra" aria-label={t('Delete', 'মুছুন')} onClick={() => setDel(p)}><Trash2 size={15} /></button></div>
            </li>
          )
        })}
      </ul>
      <Modal wide open={!!ed} onClose={() => setEd(null)} title={ed ? (db.products.some((x) => x.id === ed.id) ? t('Edit product', 'পণ্য এডিট') : t('New product', 'নতুন পণ্য')) : ''}>
        {ed && (
          <form onSubmit={save} className="space-y-4">
            {bi('name', t('Name', 'নাম'))}{bi('desc', t('Description', 'বিবরণ'), true)}{bi('unit', t('Unit', 'একক'))}{bi('season', t('Season', 'মৌসুম'))}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('Price (৳)', 'দাম (৳)')}><input className="input" inputMode="numeric" value={ed.price || ''} onChange={(e) => setEd({ ...ed, price: Number(e.target.value.replace(/\D/g, '')) })} required /></Field>
              <Field label={t('Stock (empty = unlimited)', 'স্টক (ফাঁকা = অসীম)')}><input className="input" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ''))} /></Field>
              <Field label={t('Discount % (0 = none)', 'ছাড় % (০ = নেই)')}><input className="input" inputMode="numeric" value={ed.discount ?? ''} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setEd({ ...ed, discount: v === '' ? undefined : Number(v) }) }} /></Field>
              <Field label={t('Availability', 'প্রাপ্যতা')}><select className="input" value={ed.availability} onChange={(e) => setEd({ ...ed, availability: e.target.value as Availability })}><option value="available">{t('Available', 'পাওয়া যাচ্ছে')}</option><option value="preorder">{t('Pre-order', 'প্রি-অর্ডার')}</option><option value="soldout">{t('Sold out', 'স্টক নেই')}</option></select></Field>
              <Field label={t('Type', 'ধরন')}><select className="input" value={ed.category} onChange={(e) => setEd({ ...ed, category: e.target.value as Product['category'] })}><option value="fruit">{t('Fruit', 'ফল')}</option><option value="tour">{t('Tour', 'ট্যুর')}</option></select></Field>
              <Field label={t('Default picture (if no photo)', 'ডিফল্ট ছবি (নিজের ছবি না দিলে)')}><select className="input" value={ed.imageKey} onChange={(e) => setEd({ ...ed, imageKey: e.target.value as ImageKey })}>{imageKeys.map((k) => <option key={k} value={k}>{k}</option>)}</select></Field>
            </div>
            <div>
              <p className="label">{t('Your photo', 'আপনার ছবি')}</p>
              <div className="flex items-center gap-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-forest2">{ed.image && <img src={ed.image} alt="" className="h-full w-full object-cover" />}</div>
                <div className="flex flex-wrap gap-2">
                  <PhotoButton label={ed.image ? t('Change photo', 'ছবি বদলান') : t('Upload photo', 'ছবি আপলোড')} onPick={(d) => setEd({ ...ed, image: d })} />
                  {ed.image && <button type="button" className="btn btn-ghost !px-4" onClick={() => setEd({ ...ed, image: undefined })}>{t('Remove photo', 'ছবি সরান')}</button>}
                </div>
              </div>
            </div>
            {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
            <button className="btn btn-primary w-full">{t('Save', 'সংরক্ষণ')}</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} onYes={() => del && run((d) => deleteProduct(d, del.id))} title={t('Delete product?', 'পণ্য মুছবেন?')} body={del ? l(del.name) : ''} yes={t('Delete', 'মুছুন')} />
    </>
  )
}

function PhotoButton({ onPick, label }: { onPick: (dataUrl: string) => void; label: string }) {
  const { t } = useLang()
  const toast = useToast()
  return (
    <label className="btn btn-ghost cursor-pointer !px-4 focus-within:outline focus-within:outline-2 focus-within:outline-terra">
      <ImagePlus size={16} />{label}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={async (e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (!f) return
        try { onPick(await readImage(f)) } catch { toast(t('Could not read that photo. Use a JPG, PNG or WebP under 15 MB.', 'ছবিটি পড়া যায়নি। ১৫ MB এর কম JPG, PNG বা WebP দিন।'), 'err') }
      }} />
    </label>
  )
}

function SiteTab() {
  const { t, l } = useLang()
  const { db, run } = useStore()
  const toast = useToast()
  const [c, setC] = useState<Colors>(db.settings.colors)
  const [err, setErr] = useState('')
  const saved = useRef(db.settings.colors)
  saved.current = db.settings.colors
  // Colours preview live while editing; leaving the tab without saving restores the saved colours.
  useEffect(() => () => applyTheme(saved.current), [])
  const fields: [keyof Colors, string][] = [
    ['cream', t('Page background', 'পেজের ব্যাকগ্রাউন্ড')],
    ['cream2', t('Alternate section background', 'বিকল্প সেকশনের ব্যাকগ্রাউন্ড')],
    ['forest', t('Main dark colour (headings, buttons, hero, footer)', 'প্রধান গাঢ় রং (শিরোনাম, বাটন, হিরো, ফুটার)')],
    ['forest2', t('Dark secondary', 'গাঢ় সেকেন্ডারি')],
    ['terra', t('Accent colour', 'অ্যাকসেন্ট রং')],
    ['char', t('Body text', 'সাধারণ লেখা')],
  ]
  const change = (k: keyof Colors, v: string) => { const n = { ...c, [k]: v }; setC(n); if ((Object.values(n) as string[]).every(hexOk)) applyTheme(n) }
  const save = () => { setErr(''); const r = run((d) => setColors(d, c)); if (r.ok) toast(t('Colours saved', 'রং সংরক্ষিত')); else setErr(l(r.error)) }
  const reset = () => { setC({ ...defaultColors }); applyTheme(defaultColors); run((d) => setColors(d, { ...defaultColors })); toast(t('Colours reset', 'রং আগের মতো করা হয়েছে')) }
  const applyTemplate = (colors: Colors) => { setC({ ...colors }); applyTheme(colors); const r = run((d) => setColors(d, { ...colors })); if (r.ok) toast(t('Colour template applied', 'রঙের টেমপ্লেট প্রয়োগ হয়েছে')); else toast(r.error, 'err') }
  const setImg = (key: string, src: string | null) => { const r = run((d) => setSiteImage(d, key, src)); if (!r.ok) toast(r.error, 'err') }
  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="text-2xl text-forest">{t('Colour templates', 'রঙের টেমপ্লেট')}</h2>
        <p className="mt-1 text-sm text-char/65">{t('Tap a template to change the whole website at once. You can fine-tune any colour below.', 'একটি টেমপ্লেটে ট্যাপ করলে পুরো ওয়েবসাইট একসাথে বদলে যাবে। নিচে যেকোনো রং আলাদা করেও বদলাতে পারবেন।')}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {colorTemplates.map((tp) => (
            <button key={tp.id} onClick={() => applyTemplate(tp.colors)} className="rounded-2xl border border-forest/20 p-3 text-left hover:border-forest">
              <span className="flex overflow-hidden rounded-lg border border-forest/10">{(['cream', 'cream2', 'forest', 'forest2', 'terra'] as const).map((k) => <span key={k} className="h-9 flex-1" style={{ backgroundColor: tp.colors[k] }} />)}</span>
              <span className="mt-2 block text-sm font-semibold text-forest">{l(tp.name)}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="text-2xl text-forest">{t('Colours', 'রং')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {fields.map(([k, label]) => (
            <div key={k}>
              <span className="label">{label}</span>
              <div className="flex items-center gap-2">
                <input type="color" aria-label={label} value={hexOk(c[k]) ? c[k] : '#000000'} onChange={(e) => change(k, e.target.value)} className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-forest/20 bg-transparent p-1" />
                <input className="input" aria-label={label + ' hex'} value={c[k]} onChange={(e) => change(k, e.target.value)} maxLength={7} />
              </div>
            </div>
          ))}
        </div>
        {err && <p role="alert" className="mt-4 rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
        <div className="mt-5 flex flex-wrap gap-2"><button className="btn btn-primary" onClick={save}>{t('Save colours', 'রং সংরক্ষণ')}</button><button className="btn btn-ghost" onClick={reset}>{t('Reset to default', 'ডিফল্টে ফিরুন')}</button></div>
      </section>
      <section className="card p-5">
        <h2 className="text-2xl text-forest">{t('Website photos', 'ওয়েবসাইটের ছবি')}</h2>
        <p className="mt-1 text-sm text-char/65">{t('Replace any photo on the site with your own. Fruit and tour photos are changed under Products.', 'সাইটের যেকোনো ছবি নিজের ছবি দিয়ে বদলান। ফল ও ট্যুরের ছবি “পণ্য” ট্যাবে বদলাতে হয়।')}</p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {editableImages.map((im) => (
            <div key={im.src} className="space-y-2">
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-forest2"><img src={db.settings.images[im.src] ?? im.src} alt="" className="h-full w-full object-cover" /></div>
              <p className="text-sm font-medium">{l(im.label)}</p>
              <div className="flex flex-wrap gap-2">
                <PhotoButton label={t('Replace', 'বদলান')} onPick={(d) => setImg(im.src, d)} />
                {db.settings.images[im.src] && <button className="btn btn-ghost !px-4" onClick={() => setImg(im.src, null)}>{t('Reset', 'আগেরটা')}</button>}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-char/55">{t('The home video is a file (media/hero.mp4 in the project); replace that file to change it.', 'হোম ভিডিওটি একটি ফাইল (প্রজেক্টে media/hero.mp4); বদলাতে ওই ফাইলটি বদলান।')}</p>
      </section>
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl text-forest">{t('Gallery photos', 'গ্যালারির ছবি')}</h2>
          <PhotoButton label={t('Add photo', 'ছবি যোগ করুন')} onPick={(d) => { const r = run((x) => addGalleryImage(x, d)); if (!r.ok) toast(r.error, 'err') }} />
        </div>
        <p className="mt-1 text-sm text-char/65">{t('Extra photos appear at the end of the home page gallery (up to 12).', 'অতিরিক্ত ছবি হোম পেজের গ্যালারির শেষে দেখাবে (সর্বোচ্চ ১২টি)।')}</p>
        {db.settings.gallery.length === 0 ? <p className="mt-4 text-sm text-char/55">{t('No extra photos yet.', 'এখনো কোনো অতিরিক্ত ছবি নেই।')}</p> : (
          <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-6">
            {db.settings.gallery.map((src, i) => (
              <div key={i} className="relative aspect-square overflow-hidden rounded-xl bg-forest2">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button aria-label={t('Remove photo', 'ছবি সরান')} onClick={() => run((d) => removeGalleryImage(d, i))} className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full border border-cream/70 bg-forest/40 text-cream backdrop-blur-sm"><X size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
