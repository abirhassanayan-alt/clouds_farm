import { useRef } from 'react'
import { MapPin } from 'lucide-react'
import { useLang } from '../lib/lang'
import { hrefOf, navigate } from '../lib/router'
import { useWeather } from './WeatherFx'

export function Footer() {
  const { t } = useLang()
  const { on, setOn } = useWeather()
  // Hidden entrance to the admin panel: tap the copyright line 5 times quickly.
  const taps = useRef({ n: 0, at: 0 })
  const tap = () => { const now = Date.now(); const s = taps.current; s.n = now - s.at < 2500 ? s.n + 1 : 1; s.at = now; if (s.n >= 5) { s.n = 0; navigate('admin') } }
  return (
    <footer className="bg-forest text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl">Clouds Farm</p>
          <p className="text-cream/70">ক্লাউডস ফার্ম</p>
          <p className="mt-4 flex items-start gap-2 text-sm text-cream/70"><MapPin size={16} className="mt-0.5 shrink-0" />{t('Birampur, Dinajpur, Bangladesh', 'বিরামপুর, দিনাজপুর, বাংলাদেশ')}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/50">{t('Explore', 'দেখুন')}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a className="hover:underline" href={hrefOf('')}>{t('Home & About', 'হোম ও পরিচিতি')}</a></li>
            <li><a className="hover:underline" href={hrefOf('fruits')}>{t('Fruits', 'ফল')}</a></li>
            <li><a className="hover:underline" href={hrefOf('agri-tourism')}>{t('Agri-Tourism', 'কৃষি পর্যটন')}</a></li>
            <li><a className="hover:underline" href={hrefOf('account')}>{t('My Account', 'আমার অ্যাকাউন্ট')}</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/50">{t('Our promise', 'আমাদের অঙ্গীকার')}</p>
          <p className="mt-3 text-sm text-cream/70">{t('Only three fruits — mango, litchi and papaya — grown naturally, without chemicals.', 'মাত্র তিনটি ফল — আম, লিচু ও পেঁপে — প্রাকৃতিকভাবে, রাসায়নিক ছাড়া।')}</p>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl items-center px-5 py-5 text-xs text-cream/50">
          <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="mr-4 rounded-full border border-cream/30 bg-transparent px-3 py-1 text-cream/70 hover:bg-cream/10">{on ? t('Weather effects: on', 'আবহাওয়া ইফেক্ট: চালু') : t('Weather effects: off', 'আবহাওয়া ইফেক্ট: বন্ধ')}</button>
          <span onClick={tap} className="select-none">© {new Date().getFullYear()} Clouds Farm (ক্লাউডস ফার্ম)</span>
        </div>
      </div>
    </footer>
  )
}
