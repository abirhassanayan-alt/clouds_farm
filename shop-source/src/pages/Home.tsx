import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Media } from '../components/Media'
import { ReviewsSection } from '../components/Reviews'
import { MomentsGallery } from '../components/Rewards'
import { WeatherChip } from '../components/WeatherFx'
import { Pill, Reveal } from '../components/ui'
import { farmMedia, gallery, productMedia, storySteps } from '../data/farmMedia'
import { useLang } from '../lib/lang'
import { hrefOf } from '../lib/router'
import { effAvail } from '../store/actions'
import { useImg, useStore } from '../store/store'

export function Home() {
  const { t } = useLang()
  return (
    <>
      <section className="relative overflow-hidden bg-forest pb-12 pt-28 text-cream md:pb-20 md:pt-40">
        <div className="relative z-10 mx-auto max-w-6xl px-5">
          <WeatherChip />
          <p className="eyebrow !text-cream/80">{t('Birampur, Dinajpur', 'বিরামপুর, দিনাজপুর')}</p>
          <h1 className="mt-3 text-6xl leading-none md:text-8xl">Clouds Farm</h1>
          <p className="mt-2 text-2xl text-cream/90 md:text-3xl">ক্লাউডস ফার্ম</p>
          <p className="mt-6 max-w-xl text-lg text-cream/85">{t('Mango, litchi and papaya grown naturally, and a quiet walk through the Sal forest.', 'প্রাকৃতিকভাবে ফলানো আম, লিচু ও পেঁপে — আর শালবনের ভেতর শান্ত হাঁটা।')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={hrefOf('fruits')} className="btn btn-light">{t('Shop fruits', 'ফল কিনুন')}</a>
            <a href={hrefOf('agri-tourism')} className="btn btn-ghost-light">{t('Visit Shalbon', 'শালবন ভ্রমণ')}</a>
          </div>
          <HeroVideo />
        </div>
      </section>
      <About />
      <Story />
      <Highlights />
      <Shalbon />
      <Gallery />
      <MomentsGallery />
      <ReviewsSection />
    </>
  )
}

function About() {
  const { t } = useLang()
  const items = [
    [t('No chemicals', 'রাসায়নিক নয়'), t('Natural compost, no chemical sprays, no artificial ripening.', 'প্রাকৃতিক সার, রাসায়নিক স্প্রে বা কৃত্রিম পাকানো নেই।')],
    [t('Three fruits only', 'মাত্র তিন ফল'), t('We grow mango, litchi and papaya, and do them well.', 'আম, লিচু ও পেঁপে — এই তিনটিই, মন দিয়ে।')],
    [t('Open to visitors', 'দর্শনার্থীদের জন্য উন্মুক্ত'), t('Walk the Sal forest and the orchard with us.', 'আমাদের সাথে শালবন ও বাগান ঘুরে দেখুন।')],
  ]
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Reveal><p className="eyebrow">{t('About us', 'আমাদের কথা')}</p></Reveal>
      <Reveal delay={0.05}><h2 className="mt-3 max-w-3xl text-4xl leading-tight text-forest md:text-5xl">{t('A small organic farm at the edge of the Sal forest.', 'শালবনের কিনারে ছোট্ট একটি জৈব ফার্ম।')}</h2></Reveal>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {items.map(([h, p], i) => (
          <Reveal key={i} delay={i * 0.08}><div className="border-t border-forest/20 pt-5"><h3 className="text-xl text-forest">{h}</h3><p className="mt-2 text-char/70">{p}</p></div></Reveal>
        ))}
      </div>
    </section>
  )
}

function Story() {
  const { t, l, num } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] })
  const len = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1])
  const d = 'M20 0 C 28 100, 12 200, 20 300 S 28 500, 20 600'
  return (
    <section className="bg-cream2 py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5">
        <Reveal><p className="eyebrow">{t('From orchard to door', 'বাগান থেকে দরজা')}</p></Reveal>
        <Reveal delay={0.05}><h2 className="mt-3 text-4xl text-forest md:text-5xl">{t('How your fruit reaches you', 'আপনার ফল যেভাবে পৌঁছায়')}</h2></Reveal>
        <p className="mt-3 text-sm text-char/55">{t('Illustrations', 'চিত্রাঙ্কন')}</p>
        <div ref={ref} className="relative mt-12 pl-14 md:pl-20">
          <svg className="absolute left-0 top-0 h-full w-10" viewBox="0 0 40 600" preserveAspectRatio="none" aria-hidden="true">
            <path d={d} fill="none" style={{ stroke: "rgb(var(--c-forest) / 0.15)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <motion.path d={d} fill="none" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ pathLength: len, stroke: "rgb(var(--c-terra))" }} />
          </svg>
          <ol className="space-y-14">
            {storySteps.map((s, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-14 top-0 grid h-9 w-9 place-items-center rounded-full bg-forest text-sm font-semibold text-cream md:-left-20">{num(i + 1)}</span>
                <Reveal>
                  <div className="grid gap-5 md:grid-cols-2 md:items-center">
                    <Media item={{ src: s.src, alt: s.title }} ratio="video" className="rounded-2xl" />
                    <div><h3 className="text-2xl text-forest">{l(s.title)}</h3><p className="mt-2 text-char/70">{l(s.text)}</p></div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Highlights() {
  const { t, l, money } = useLang()
  const { db } = useStore()
  const fruits = db.products.filter((p) => p.category === 'fruit')
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <div className="flex items-end justify-between gap-4">
        <div><Reveal><p className="eyebrow">{t('This season', 'এই মৌসুমে')}</p></Reveal><Reveal delay={0.05}><h2 className="mt-3 text-4xl text-forest md:text-5xl">{t('Seasonal highlights', 'মৌসুমি আয়োজন')}</h2></Reveal></div>
        <a href={hrefOf('fruits')} className="hidden items-center gap-1 text-sm font-semibold text-forest md:inline-flex">{t('All fruits', 'সব ফল')}<ArrowRight size={16} /></a>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {fruits.map((p, i) => {
          const a = effAvail(p)
          return (
            <Reveal key={p.id} delay={i * 0.1}>
              <a href={hrefOf('fruits')} className="group block">
                <Media item={productMedia(p)} ratio="portrait" className="rounded-2xl" />
                <div className="mt-4 flex items-baseline justify-between gap-3"><h3 className="text-2xl text-forest">{l(p.name)}</h3><span className="font-semibold">{money(p.price)} <span className="text-sm font-normal text-char/60">{l(p.unit)}</span></span></div>
                <div className="mt-2 flex items-center gap-2 text-sm text-char/70"><Pill tone={a === 'available' ? 'green' : a === 'preorder' ? 'terra' : 'gray'}>{a === 'available' ? t('Available', 'পাওয়া যাচ্ছে') : a === 'preorder' ? t('Pre-order', 'প্রি-অর্ডার') : t('Sold out', 'স্টক নেই')}</Pill>{l(p.season)}</div>
              </a>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function Shalbon() {
  const { db } = useStore()
  const c = db.settings.colors
  return <ShalbonInner key={c.cream + c.forest + c.char} c={c} />
}

function ShalbonInner({ c }: { c: { cream: string; forest: string; char: string } }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 25%'] })
  const bg = useTransform(scrollYProgress, [0, 1], [c.cream, c.forest])
  const fg = useTransform(scrollYProgress, [0, 1], [c.char, c.cream])
  return (
    <motion.section ref={ref} style={reduce ? { backgroundColor: c.forest, color: c.cream } : { backgroundColor: bg, color: fg }} className="py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2">
        <Reveal><Media item={farmMedia.shalbon} ratio="video" className="rounded-2xl" /></Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow !text-cream/70">{t('Agri-Tourism', 'কৃষি পর্যটন')}</p>
          <h2 className="mt-3 text-4xl leading-tight md:text-5xl">{t('Walk the Shalbon, slowly.', 'ধীরে হাঁটুন শালবনে।')}</h2>
          <p className="mt-4 opacity-80">{t('Guided forest walks, orchard photography and quiet time in nature, from ৳100 a person.', 'গাইডেড বন ভ্রমণ, বাগানে ছবি তোলা আর নিরিবিলি প্রকৃতি — জনপ্রতি ৳১০০ থেকে।')}</p>
          <a href={hrefOf('agri-tourism')} className="btn btn-light mt-7">{t('See day visits', 'ভ্রমণ দেখুন')}<ArrowRight size={16} /></a>
        </Reveal>
      </div>
    </motion.section>
  )
}

function Gallery() {
  const { t } = useLang()
  const { db } = useStore()
  const extra = db.settings.gallery.map((src, i) => ({ item: { src, alt: { en: 'Clouds Farm photo', bn: 'ক্লাউডস ফার্মের ছবি' } }, ratio: (i % 2 ? 'portrait' : 'video') as 'portrait' | 'video' }))
  const all = [...gallery, ...extra]
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Reveal><p className="eyebrow">{t('Gallery', 'গ্যালারি')}</p></Reveal>
      <div className="mt-8 grid grid-cols-2 items-start gap-3 md:grid-cols-3 md:gap-5">
        {all.map((g, i) => (
          <Reveal key={i} delay={(i % 3) * 0.08} className={`${i % 3 === 1 ? 'md:mt-10' : ''}`}>
            <Media item={g.item} ratio={g.ratio} className="rounded-xl" />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function HeroVideo() {
  const { t } = useLang()
  const poster = useImg(farmMedia.hero.poster)
  const reduce = useReducedMotion()
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)
  // Browsers only allow sound after a tap, so the video starts muted and the button turns sound on.
  const toggleSound = () => {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted && v.paused) void v.play().catch(() => {})
  }
  const togglePlay = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) void v.play().catch(() => {}); else v.pause()
  }
  return (
    <div className="relative mt-10 aspect-video w-full overflow-hidden rounded-2xl bg-forest2 md:mt-14 md:rounded-3xl">
      <video ref={ref} src={farmMedia.hero.video} poster={poster} autoPlay={!reduce} muted loop playsInline preload="metadata"
        aria-label={t('Aerial video of Clouds Farm', 'ক্লাউডস ফার্মের আকাশ থেকে ভিডিও')}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-forest/80 to-transparent p-3 md:p-4">
        <button onClick={togglePlay} aria-label={playing ? t('Pause video', 'ভিডিও থামান') : t('Play video', 'ভিডিও চালান')} className="grid h-11 w-11 place-items-center rounded-full border border-cream/60 bg-transparent text-cream backdrop-blur-[2px] hover:bg-cream/15">
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button onClick={toggleSound} aria-pressed={!muted} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream/60 bg-transparent px-4 text-sm font-semibold text-cream backdrop-blur-[2px] hover:bg-cream/15">
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          {muted ? t('Turn sound on', 'সাউন্ড চালু করুন') : t('Sound on', 'সাউন্ড চালু')}
        </button>
      </div>
    </div>
  )
}
