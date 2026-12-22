import { useEffect, useState } from 'react'
import { Field, PageHead, useToast } from '../components/ui'
import { useLang } from '../lib/lang'
import { navigate } from '../lib/router'
import { useStore } from '../store/store'

export function Login() {
  const { t, l } = useLang()
  const { me, login, signup } = useStore()
  const toast = useToast()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [f, setF] = useState({ name: '', phone: '', password: '', address: '' })
  const [err, setErr] = useState('')
  useEffect(() => { if (me) navigate('account') }, [me])
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    const r = await (mode === 'login' ? login(f.phone, f.password) : signup(f))
    if (r.ok) toast(t('Welcome to Clouds Farm', 'ক্লাউডস ফার্মে স্বাগতম')); else setErr(l(r.error))
  }
  return (
    <>
      <PageHead eyebrow={t('Account', 'অ্যাকাউন্ট')} title={mode === 'login' ? t('Log in', 'লগইন') : t('Create account', 'অ্যাকাউন্ট খুলুন')} />
      <div className="mx-auto max-w-md px-5 pb-24">
        <div className="mb-5 grid grid-cols-2 rounded-full border border-forest/20 p-1" role="tablist">
          {(['login', 'signup'] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErr('') }} className={`min-h-[44px] rounded-full text-sm font-semibold ${mode === m ? 'border border-forest text-forest' : 'border border-transparent text-forest/60'}`}>{m === 'login' ? t('Log in', 'লগইন') : t('Sign up', 'সাইন আপ')}</button>
          ))}
        </div>
        <form onSubmit={submit} className="card space-y-4 p-5">
          {mode === 'signup' && <Field label={t('Full name', 'পূর্ণ নাম')}><input className="input" value={f.name} onChange={set('name')} autoComplete="name" required /></Field>}
          <Field label={t('Mobile number', 'মোবাইল নম্বর')}><input className="input" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="01XXXXXXXXX" required /></Field>
          <Field label={t('Password', 'পাসওয়ার্ড')}><input className="input" type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></Field>
          {mode === 'signup' && <Field label={t('Delivery address (optional)', 'ডেলিভারি ঠিকানা (ঐচ্ছিক)')}><textarea className="input" rows={2} value={f.address} onChange={set('address')} /></Field>}
          {err && <p role="alert" className="rounded-xl bg-terra/10 p-3 text-sm text-terra">{err}</p>}
          <button className="btn btn-primary w-full" type="submit">{mode === 'login' ? t('Log in', 'লগইন') : t('Create account', 'অ্যাকাউন্ট খুলুন')}</button>
        </form>
      </div>
    </>
  )
}
