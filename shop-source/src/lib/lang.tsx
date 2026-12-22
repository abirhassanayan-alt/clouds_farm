import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage } from './storage'
export type Lang = 'bn' | 'en'
export type L = { en: string; bn: string }
type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (en: string, bn: string) => string
  l: (x: L) => string
  num: (n: number) => string
  money: (n: number) => string
  date: (iso: string) => string
}
const C = createContext<Ctx | null>(null)
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (storage.get('cf_lang') === 'en' ? 'en' : 'bn'))
  const setLang = useCallback((x: Lang) => { setLangState(x); storage.set('cf_lang', x) }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const value = useMemo<Ctx>(() => {
    const loc = lang === 'bn' ? 'bn-BD' : 'en-US'
    const nf = new Intl.NumberFormat(loc)
    const df = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    const num = (n: number) => nf.format(n)
    return {
      lang, setLang,
      t: (en, bn) => (lang === 'bn' ? bn : en),
      l: (x) => x[lang],
      num,
      money: (n) => '৳' + num(n),
      date: (iso) => { const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso); return isNaN(+d) ? iso : df.format(d) },
    }
  }, [lang, setLang])
  return <C.Provider value={value}>{children}</C.Provider>
}
export function useLang() {
  const v = useContext(C)
  if (!v) throw new Error('LangProvider missing')
  return v
}
