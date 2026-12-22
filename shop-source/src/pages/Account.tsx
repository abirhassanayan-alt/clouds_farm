import { useEffect, useState } from 'react'
import { LogOut, Wallet } from 'lucide-react'
import { Invoice } from '../components/Invoice'
import { ReviewTab } from '../components/Reviews'
import { RewardsTab } from '../components/Rewards'
import { Confirm, Field, Modal, PageHead, Pill, StatusPill, useToast } from '../components/ui'
import { backendConfig } from '../lib/backend.config'
import { useLang } from '../lib/lang'
import { navigate } from '../lib/router'
import { addCustomerReply, changePassword, requestTopUp, setOrderStatus, updateProfile } from '../store/actions'
import { useStore } from '../store/store'
import type { Order, TopUpMethod } from '../store/types'

export function Account() {
  const { t, money } = useLang()
  const { me, logout } = useStore()
  const [tab, setTab] = useState<'wallet' | 'orders' | 'reviews' | 'rewards' | 'profile'>('wallet')
  useEffect(() => { if (!me) navigate('login') }, [me])
  if (!me) return null
  return (
    <>
      <PageHead eyebrow="Clouds Farm (ক্লাউডস ফার্ম)" title={t('My account', 'আমার অ্যাকাউন্ট')} />
      <div className="mx-auto max-w-4xl px-5 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-forest p-6 text-cream">
          <div>
            <p className="flex items-center gap-2 text-sm text-cream/70"><Wallet size={16} />{t('Account balance', 'অ্যাকাউন্ট ব্যালেন্স')}</p>
            <p className="mt-1 font-display text-5xl">{money(me.balance)}</p>
            <p className="mt-2 text-sm text-cream/70">{me.name} · {me.phone}</p>
          </div>
          <button className="btn btn-ghost-light" onClick={() => { logout(); navigate('') }}><LogOut size={16} />{t('Log out', 'লগআউট')}</button>
        </div>
        {me.blocked && <p className="mt-4 rounded-xl bg-terra/10 p-3 text-sm text-terra">{t('Your account is blocked. Please contact the farm.', 'আপনার অ্যাকাউন্ট ব্লক করা আছে। ফার্মের সাথে যোগাযোগ করুন।')}</p>}
        <div className="mt-6 flex gap-2 overflow-x-auto" role="tablist">
          {([['wallet', t('Wallet', 'ওয়ালেট')], ['orders', t('Orders & Bookings', 'অর্ডার ও বুকিং')], ['reviews', t('Reviews', 'রিভিউ')], ['rewards', t('Rewards', 'পুরস্কার')], ['profile', t('Profile', 'প্রোফাইল')]] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`btn shrink-0 ${tab === k ? 'btn-primary' : 'btn-ghost'}`}>{label}</button>
          ))}
        </div>
        <div className="mt-6">{tab === 'wallet' ? <WalletTab /> : tab === 'orders' ? <OrdersTab /> : tab === 'reviews' ? <ReviewTab /> : tab === 'rewards' ? <RewardsTab /> : <ProfileTab />}</div>
      </div>
    </>
  )
}

function WalletTab() {
  const { t, l, money, date } = useLang()
  const { me, db, run } = useStore()
  const toast = useToast()
  const [method, setMethod] = useState<TopUpMethod>('bKash')
  const [amount, setAmount] = useState('500')
  const [ref, setRef] = useState('')
  const [err, setErr] = useState('')
  if (!me) return null
  const mine = db.txns.filter((x) => x.customerId === me.id)
  const reqs = db.topups.filter((x) => x.customerId === me.id)
  const pay = method === 'Cash' ? '' : backendConfig.payNumbers[method]
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    const r = run((d) => requestTopUp(d, { customerId: me.id, method, refId: ref, amount: Number(amount) }))
    if (r.ok) { setRef(''); toast(t('Top-up request sent. The farm will review it.', 'টপ-আপ অনুরোধ পাঠানো হয়েছে। ফার্ম যাচাই করবে।')) } else setErr(l(r.error))
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={submit} className="card space-y-4 p-5">
        <h2 className="text-2xl text-forest">{t('Add balance', 'ব্যালেন্স যোগ করুন')}</h2>
        <div className="flex gap-2">
          {(['bKash', 'Nagad', 'Cash'] as const).map((m) => <button type="button" key={m} onClick={() => setMethod(m)} aria-pressed={method === m} className={`btn flex-1 ${method === m ? 'btn-primary' : 'btn-ghost'}`}>{m}</button>)}
        </div>
        <p className="rounded-xl bg-cream p-3 text-sm text-char/75">
          {method === 'Cash' ? t('Hand cash to the farm, then enter the receipt or reference number.', 'ফার্মে ক্যাশ দিন, তারপর রসিদ বা রেফারেন্স নম্বর লিখুন।')
            : pay ? t(`Send money to ${pay} (${method}), then enter the transaction ID.`, `${pay} (${method}) নম্বরে টাকা পাঠিয়ে ট্রানজেকশন আইডি লিখুন।`)
            : t(`The farm will share its ${method} number on request. Send money, then enter the transaction ID.`, `ফার্ম অনুরোধে ${method} নম্বর জানাবে। টাকা পাঠিয়ে ট্রানজেকশন আইডি লিখুন।`)}
        </p>
        <Field label={t('Amount (৳)', 'পরিমাণ (৳)')}><input className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} required /></Field>
        <Field label={t('Transaction / reference ID', 'ট্রানজেকশন / রেফারেন্স আইডি')}><input className="input" value={ref} onChange={(e) => setRef(e.target.value)} required /></Field>
        {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
        <button className="btn btn-primary w-full" disabled={me.blocked}>{t('Submit request', 'অনুরোধ পাঠান')}</button>
        {reqs.length > 0 && (
          <div>
            <p className="label">{t('My requests', 'আমার অনুরোধ')}</p>
            <ul className="space-y-2 text-sm">
              {reqs.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2"><span>{r.method} · {r.refId} · {money(r.amount)}</span><Pill tone={r.status === 'Approved' ? 'green' : r.status === 'Rejected' ? 'red' : 'amber'}>{r.status === 'Approved' ? t('Approved', 'অনুমোদিত') : r.status === 'Rejected' ? t('Rejected', 'প্রত্যাখ্যাত') : t('Pending', 'পেন্ডিং')}</Pill></li>
              ))}
            </ul>
          </div>
        )}
      </form>
      <div className="card p-5">
        <h2 className="text-2xl text-forest">{t('Transactions', 'লেনদেন')}</h2>
        {mine.length === 0 ? <p className="mt-4 text-sm text-char/60">{t('No transactions yet.', 'এখনো কোনো লেনদেন নেই।')}</p> : (
          <ul className="mt-4 divide-y divide-forest/10">
            {mine.map((x) => (
              <li key={x.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <div><p className="font-medium">{l(x.note)}</p><p className="text-xs text-char/55">{date(x.date)}</p></div>
                <span className={`shrink-0 font-semibold ${x.type === 'credit' ? 'text-forest' : 'text-terra'}`}>{x.type === 'credit' ? '+' : '−'}{money(x.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ReplyBox({ orderId, customerId, hasNotes }: { orderId: string; customerId: string; hasNotes: boolean }) {
  const { t, l } = useLang()
  const { run } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [txt, setTxt] = useState('')
  const [err, setErr] = useState('')
  if (!open) return <button className="mt-2 text-sm font-semibold text-forest underline" onClick={() => setOpen(true)}>{hasNotes ? t('Reply to the farm', 'ফার্মকে উত্তর দিন') : t('Message the farm', 'ফার্মকে বার্তা পাঠান')}</button>
  const send = (e: React.FormEvent) => { e.preventDefault(); const r = run((d) => addCustomerReply(d, orderId, customerId, txt)); if (r.ok) { setTxt(''); setErr(''); setOpen(false); toast(t('Message sent to the farm', 'ফার্মকে বার্তা পাঠানো হয়েছে')) } else setErr(l(r.error)) }
  return (
    <form onSubmit={send} className="mt-2 flex flex-col gap-2">
      <textarea className="input min-h-[70px]" maxLength={300} value={txt} onChange={(e) => setTxt(e.target.value)} required />
      {err && <p role="alert" className="text-sm text-terra">{err}</p>}
      <div className="flex gap-2"><button className="btn btn-primary !px-4">{t('Send', 'পাঠান')}</button><button type="button" className="btn btn-ghost !px-4" onClick={() => setOpen(false)}>{t('Cancel', 'বাতিল')}</button></div>
    </form>
  )
}

function OrdersTab() {
  const { t, l, money, num, date } = useLang()
  const { me, db, run } = useStore()
  const toast = useToast()
  const [view, setView] = useState<Order | null>(null)
  const [cancel, setCancel] = useState<Order | null>(null)
  if (!me) return null
  const mine = db.orders.filter((o) => o.customerId === me.id)
  const live = view ? db.orders.find((o) => o.id === view.id) ?? view : null
  const doCancel = (o: Order) => {
    const r = run((d) => setOrderStatus(d, o.id, 'Cancelled', { customerId: me.id }))
    if (r.ok) toast(o.payment === 'Wallet' ? t('Cancelled. Refunded to your wallet.', 'বাতিল হয়েছে। ওয়ালেটে ফেরত দেওয়া হয়েছে।') : t('Cancelled.', 'বাতিল হয়েছে।')); else toast(r.error, 'err')
  }
  if (mine.length === 0) return <div className="card p-6 text-char/60">{t('No orders or bookings yet.', 'এখনো কোনো অর্ডার বা বুকিং নেই।')}</div>
  return (
    <>
      <ul className="space-y-3">
        {mine.map((o) => (
          <li key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-forest">{o.id} <span className="font-normal text-char/60">· {date(o.date)}</span></p>
              <p className="text-sm">{l(o.productName)} × {num(o.qty)} · {money(o.total)} · {o.payment === 'Wallet' ? t('Wallet', 'ওয়ালেট') : t('Cash', 'ক্যাশ')}{o.discountPct ? ` · −${num(o.discountPct)}%` : ''}</p>
              {(o.notes ?? []).length > 0 && (
                <div className="mt-2 space-y-1 rounded-xl bg-cream p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-terra">{t('Update from the farm', 'ফার্মের আপডেট')}</p>
                  {(o.notes ?? []).map((n, i) => <p key={i} className={n.from === 'customer' ? 'text-right text-forest' : ''}>{n.from === 'customer' && <span className="mr-1 text-xs font-semibold">{t('You:', 'আপনি:')}</span>}{n.text} <span className="text-xs text-char/55">· {date(n.date)}</span></p>)}
                </div>
              )}
              {o.status !== 'Cancelled' && <ReplyBox orderId={o.id} customerId={me.id} hasNotes={(o.notes ?? []).length > 0} />}
            </div>
            <div className="flex items-center gap-2"><StatusPill s={o.status} />
              <button className="btn btn-ghost !px-4" onClick={() => setView(o)}>{t('Invoice', 'ইনভয়েস')}</button>
              {o.status === 'Pending' && <button className="btn btn-ghost !px-4 !text-terra" onClick={() => setCancel(o)}>{t('Cancel', 'বাতিল')}</button>}
            </div>
          </li>
        ))}
      </ul>
      <Modal open={!!live} onClose={() => setView(null)} title={t('Invoice', 'ইনভয়েস')}>{live && <Invoice o={live} />}</Modal>
      <Confirm open={!!cancel} onClose={() => setCancel(null)} onYes={() => cancel && doCancel(cancel)} title={t('Cancel this order?', 'অর্ডার বাতিল করবেন?')}
        body={cancel?.payment === 'Wallet' ? t('The amount will be refunded to your wallet.', 'টাকা ওয়ালেটে ফেরত যাবে।') : t('This cannot be undone.', 'এটি আর ফেরানো যাবে না।')} yes={t('Yes, cancel', 'হ্যাঁ, বাতিল')} />
    </>
  )
}

function ProfileTab() {
  const { t, l } = useLang()
  const { me, run, runAsync } = useStore()
  const toast = useToast()
  const [f, setF] = useState({ name: me?.name ?? '', phone: me?.phone ?? '', email: me?.email ?? '', address: me?.address ?? '' })
  const [pw, setPw] = useState({ old: '', next: '' })
  const [e1, setE1] = useState(''); const [e2, setE2] = useState('')
  if (!me) return null
  const save = (e: React.FormEvent) => { e.preventDefault(); setE1(''); const r = run((d) => updateProfile(d, me.id, f)); if (r.ok) toast(t('Profile saved', 'প্রোফাইল সংরক্ষিত')); else setE1(l(r.error)) }
  const chg = async (e: React.FormEvent) => { e.preventDefault(); setE2(''); const r = await runAsync((d) => changePassword(d, me.id, pw.old, pw.next)); if (r.ok) { setPw({ old: '', next: '' }); toast(t('Password changed', 'পাসওয়ার্ড পরিবর্তিত')) } else setE2(l(r.error)) }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={save} className="card space-y-4 p-5">
        <h2 className="text-2xl text-forest">{t('Profile', 'প্রোফাইল')}</h2>
        <Field label={t('Name', 'নাম')}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label={t('Mobile number', 'মোবাইল নম্বর')}><input className="input" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required /></Field>
        <Field label={t('Email (optional)', 'ইমেইল (ঐচ্ছিক)')}><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label={t('Delivery address', 'ডেলিভারি ঠিকানা')}><textarea className="input" rows={3} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        {e1 && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{e1}</p>}
        <button className="btn btn-primary w-full">{t('Save', 'সংরক্ষণ')}</button>
      </form>
      <form onSubmit={chg} className="card space-y-4 self-start p-5">
        <h2 className="text-2xl text-forest">{t('Change password', 'পাসওয়ার্ড পরিবর্তন')}</h2>
        <Field label={t('Current password', 'বর্তমান পাসওয়ার্ড')}><input className="input" type="password" autoComplete="current-password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} required /></Field>
        <Field label={t('New password', 'নতুন পাসওয়ার্ড')}><input className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></Field>
        {e2 && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{e2}</p>}
        <button className="btn btn-primary w-full">{t('Update password', 'পাসওয়ার্ড আপডেট')}</button>
      </form>
    </div>
  )
}
