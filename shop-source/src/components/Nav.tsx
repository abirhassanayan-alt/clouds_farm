import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, UserRound, Wallet, X } from 'lucide-react'
import { useLang } from '../lib/lang'
import { hrefOf, navigate, type Route } from '../lib/router'
import { useStore } from '../store/store'
import { ease } from './ui'

export function Nav({ route }: { route: Route }) {
  const { t, lang, setLang, money } = useLang()
  const { me, logout } = useStore()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [route])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  const links: { r: Route; en: string; bn: string }[] = [
    { r: '', en: 'Home', bn: 'হোম' },
    { r: 'fruits', en: 'Fruits', bn: 'ফল' },
    { r: 'agri-tourism', en: 'Agri-Tourism', bn: 'কৃষি পর্যটন' },
  ]
  const accountRoute: Route = me ? 'account' : 'login'
  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">{t('Skip to content', 'মূল অংশে যান')}</a>
      <header className="fixed inset-x-0 top-3 z-50 px-3">
        <nav aria-label={t('Main', 'প্রধান মেনু')} className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-forest/10 bg-cream/90 py-1.5 pl-4 pr-1.5 shadow-[0_8px_30px_-12px_rgba(22,38,29,0.35)] backdrop-blur-md">
          <a href={hrefOf('')} className="leading-none" aria-label="Clouds Farm (ক্লাউডস ফার্ম)">
            <span className="block font-display text-lg font-semibold text-forest">Clouds Farm</span>
            <span className="block text-[11px] text-char/60">ক্লাউডস ফার্ম</span>
          </a>
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((k) => (
              <li key={k.r}>
                <a href={hrefOf(k.r)} aria-current={route === k.r ? 'page' : undefined} className={`relative block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${route === k.r ? 'text-forest' : 'text-forest/70 hover:bg-forest/5'}`}>
                  {route === k.r && <motion.span layoutId="navActive" className="absolute inset-0 rounded-full border border-forest" transition={{ duration: 0.35, ease }} />}
                  <span className="relative">{t(k.en, k.bn)}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1.5">
            {me && (
              <a href={hrefOf('account')} aria-label={t('Wallet balance', 'ওয়ালেট ব্যালেন্স')} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-terra/50 px-3 text-sm font-semibold text-terra">
                <Wallet size={15} /><span>{money(me.balance)}</span>
              </a>
            )}
            <a href={hrefOf(accountRoute)} aria-label={me ? t('My account', 'আমার অ্যাকাউন্ট') : t('Log in', 'লগইন')} aria-current={route === accountRoute ? 'page' : undefined} className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-forest hover:bg-forest/5 md:inline-flex">
              <UserRound size={16} />{me ? me.name.split(' ')[0] : t('Log in', 'লগইন')}
            </a>
            <button onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} aria-label={t('Switch to Bangla', 'Switch to English')} className="h-10 rounded-full border border-forest/20 px-3 text-sm font-semibold text-forest hover:bg-forest/5">
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button onClick={() => setOpen(true)} aria-label={t('Open menu', 'মেনু খুলুন')} aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-full border border-forest text-forest md:hidden"><Menu size={18} /></button>
          </div>
        </nav>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-forest/60" onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label={t('Menu', 'মেনু')} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.3, ease }}
              className="absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col bg-forest p-6 text-cream">
              <div className="flex items-center justify-between">
                <span className="font-display text-xl">Clouds Farm</span>
                <button onClick={() => setOpen(false)} aria-label={t('Close menu', 'মেনু বন্ধ করুন')} className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream/10"><X size={20} /></button>
              </div>
              <ul className="mt-8 space-y-1">
                {[...links, { r: accountRoute, en: me ? 'My Account' : 'Log in / Sign up', bn: me ? 'আমার অ্যাকাউন্ট' : 'লগইন / সাইন আপ' }].map((k) => (
                  <li key={k.r + k.en}>
                    <a href={hrefOf(k.r)} onClick={() => { setOpen(false); navigate(k.r) }} aria-current={route === k.r ? 'page' : undefined}
                      className={`block rounded-xl px-4 py-3.5 font-display text-2xl ${route === k.r ? 'bg-cream/10' : ''}`}>{t(k.en, k.bn)}</a>
                  </li>
                ))}
              </ul>
              {me && <button onClick={() => { logout(); setOpen(false); navigate('') }} className="btn btn-ghost-light mt-auto">{t('Log out', 'লগআউট')}</button>}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
