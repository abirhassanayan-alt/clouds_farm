import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLang } from '../lib/lang'
import { storage } from '../lib/storage'
import { KIND_L, SEASON_L, liveWeather, seasonal, type Wx } from '../lib/weather'

type Ctx = { wx: Wx; on: boolean; setOn: (v: boolean) => void }
const C = createContext<Ctx | null>(null)
export const useWeather = () => { const v = useContext(C); if (!v) throw new Error('WeatherProvider missing'); return v }

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [wx, setWx] = useState<Wx>(() => seasonal())
  const [on, setOnState] = useState(() => storage.get('cf_fx') !== 'off')
  useEffect(() => { let alive = true; void liveWeather().then((w) => { if (alive && w) setWx(w) }); return () => { alive = false } }, [])
  const setOn = (v: boolean) => { setOnState(v); storage.set('cf_fx', v ? 'on' : 'off') }
  const value = useMemo(() => ({ wx, on, setOn }), [wx, on])
  return <C.Provider value={value}>{children}</C.Provider>
}

type P = { x: number; y: number; v: number; s: number; a: number; r: number; c: number; k?: number }

/** A real six-armed snow crystal, drawn once to a small canvas and then stamped many times. */
function flakeSprite(v: number) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S
  const x = c.getContext('2d')!; x.translate(S / 2, S / 2); x.lineCap = 'round'
  x.shadowColor = 'rgba(60,95,150,0.65)'; x.shadowBlur = 4; x.strokeStyle = 'rgba(255,255,255,0.97)'; x.fillStyle = 'rgba(255,255,255,0.97)'
  const L = S * 0.38, br = v === 0 ? [[0.34, 0.26], [0.58, 0.22], [0.78, 0.12]] : v === 1 ? [[0.5, 0.3]] : [[0.28, 0.2], [0.48, 0.3], [0.7, 0.18]]
  for (let i = 0; i < 6; i++) {
    x.save(); x.rotate((i * Math.PI) / 3)
    x.lineWidth = v === 2 ? 4 : 2.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.stroke()
    x.lineWidth = v === 2 ? 3 : 1.7
    for (const [pos, len] of br) for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(L * pos, 0); x.lineTo(L * pos + L * len * 0.75, sg * L * len); x.stroke() }
    x.restore()
  }
  x.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; x.lineTo(Math.cos(a) * L * 0.2, Math.sin(a) * L * 0.2) } x.closePath(); x.fill()
  return c
}
let fogT0 = 0   // when the fog first appeared in this visit, so it keeps thinning across page changes
type Drop = { x: number; y: number; r: number; wait: number; slide: number; trail: { x: number; y: number }[] }

/** Full-page weather and season layer. It sits over the page, ignores touches, and is kept faint so text stays readable. */
export function WeatherLayer({ off }: { off?: boolean }) {
  const { wx, on } = useWeather()
  const cv = useRef<HTMLCanvasElement>(null)
  const active = on && !off
  useEffect(() => {
    const c = cv.current; if (!c || !active) return
    const ctx = c.getContext('2d'); if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let W = 0, H = 0, raf = 0, visible = !document.hidden, last = 0, flash = 0, flick = 0, nextFlash = 3
    const fit = () => { W = window.innerWidth; H = window.innerHeight; const d = Math.min(window.devicePixelRatio || 1, 1.25); c.width = Math.round(W * d); c.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0) }
    fit()
    const R = Math.random
    const sc = Math.min(1, (W * H) / (1000 * 700))
    const mk = (n: number, f: () => P) => Array.from({ length: Math.max(4, Math.round(n * sc)) }, f)
    const storm = wx.kind === 'storm', wet = wx.kind === 'rain' || storm, sn = wx.season
    // Rain in two depth layers: far streaks are short, thin and faint; near streaks are long, bright and fast.
    const far = wet ? mk(storm ? 280 : 200, () => ({ x: R() * (W + 200), y: R() * H, v: 520 + R() * 160, s: 9 + R() * 8, a: 0.28 + R() * 0.2, r: 0, c: 0 })) : []
    const near = wet ? mk(storm ? 170 : 110, () => ({ x: R() * (W + 200), y: R() * H, v: 1000 + R() * 420, s: 26 + R() * 22, a: 0.55 + R() * 0.3, r: 0, c: 0 })) : []
    // Drops sticking to the "glass", sliding down in short jerks and leaving a thin wet trail.
    const mkDrop = (): Drop => ({ x: R() * W, y: R() * H * 0.9, r: 2 + R() * 3.2, wait: R() * 6, slide: 0, trail: [] })
    const glass: Drop[] = wet ? Array.from({ length: Math.max(5, Math.round((storm ? 30 : 22) * sc)) }, mkDrop) : []
    const fogBlob = wx.kind === 'fog', hardSnow = wx.kind === 'snow', snowing = hardSnow || fogBlob
    // Snowfall like a macro photo: real crystals, tiny specks, and big soft out-of-focus bokeh discs, all swaying in a gusting wind.
    const fl = fogBlob ? 0.55 : 1, cut = (n: number) => Math.max(3, Math.round(n * fl))
    const sprites = snowing ? [0, 1, 2].map(flakeSprite) : []
    const specks = snowing ? mk(cut(240), () => ({ x: R() * W, y: R() * H, v: 45 + R() * 45, s: 0.8 + R() * 1.1, a: R() * 6.28, r: 0.6 + R() * 0.8, c: 0.5 + R() * 0.4 })) : []
    const crystals = snowing ? mk(cut(70), () => ({ x: R() * W, y: R() * H, v: 38 + R() * 52, s: 15 + R() * 22, a: R() * 6.28, r: (R() - 0.5) * 1.4, c: 0.7 + R() * 0.3, k: Math.floor(R() * 3) })) : []
    const bigs = snowing ? mk(cut(16), () => ({ x: R() * W, y: R() * H, v: 55 + R() * 60, s: 48 + R() * 40, a: R() * 6.28, r: (R() - 0.5) * 0.9, c: 0.4 + R() * 0.25, k: Math.floor(R() * 3) })) : []
    const bokeh = snowing ? mk(cut(22), () => ({ x: R() * W, y: R() * H, v: 18 + R() * 38, s: 14 + R() * 34, a: R() * 6.28, r: 0.3 + R() * 0.5, c: 0.16 + R() * 0.16 })) : []
    // Fog and cloud: wide, soft banks drifting at different speeds, thicker near the bottom.
    const banks = fogBlob || snowing || wx.kind === 'cloud' || wet ? mk(fogBlob ? 15 : 8, () => ({ x: R() * W, y: fogBlob ? H * (0.25 + R() * 0.75) : H * R() * 0.45, v: (5 + R() * 11) * (R() < 0.7 ? 1 : -1), s: (fogBlob ? 260 : 190) + R() * 200, a: fogBlob ? 0.22 + R() * 0.12 : 0.17 + R() * 0.1, r: R() * 6.28, c: 0 })) : []
    const stars = wx.kind === 'night' ? mk(120, () => ({ x: R() * W, y: R() * H * 0.6, v: 0, s: 0.8 + R() * 1.4, a: 0, r: R() * 6.28, c: 0 })) : []
    const petals = sn === 'boshonto' && !wet ? mk(42, () => ({ x: R() * W, y: R() * H, v: 22 + R() * 26, s: 4 + R() * 4, a: R() * 6.28, r: (R() - 0.5) * 1.8, c: R() })) : []
    const kash = sn === 'shorot' && !wet ? mk(20, () => ({ x: R() * W, y: R() * H, v: 14 + R() * 14, s: 9 + R() * 7, a: R() * 6.28, r: (R() - 0.5) * 0.8, c: 0 })) : []
    const leaves = sn === 'hemonto' && !wet && !fogBlob ? mk(24, () => ({ x: R() * W, y: R() * H, v: 26 + R() * 22, s: 5 + R() * 3, a: R() * 6.28, r: (R() - 0.5) * 2.2, c: R() })) : []

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now
      const k = reduce ? 0 : dt, tt = now / 1000
      ctx.clearRect(0, 0, W, H)
      if (wet) { ctx.fillStyle = storm ? 'rgba(25,38,58,0.3)' : 'rgba(40,60,80,0.16)'; ctx.fillRect(0, 0, W, H) }
      if (wx.kind === 'night') { ctx.fillStyle = 'rgba(15,25,50,0.26)'; ctx.fillRect(0, 0, W, H) }
      if (wx.kind === 'sun') {
        const cx = W * 0.86, cy = H * 0.04, rr = Math.max(W, H) * (0.6 + 0.03 * Math.sin(tt * 0.8))
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(255,200,90,0.62)'); g.addColorStop(0.3, 'rgba(255,190,90,0.26)'); g.addColorStop(1, 'rgba(255,180,70,0)')
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(tt * 0.03); ctx.fillStyle = 'rgba(255,205,110,0.11)'
        for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-45, rr); ctx.lineTo(45, rr); ctx.fill() }
        ctx.restore()
        if (sn === 'grisma') { ctx.fillStyle = 'rgba(255,150,60,0.1)'; ctx.fillRect(0, 0, W, H) }
      }
      if (sn === 'hemonto' && (wx.kind === 'sun' || wx.kind === 'cloud')) {   // low golden morning light, slanting in from the top
        const g = ctx.createLinearGradient(0, 0, W, H * 0.7); g.addColorStop(0, 'rgba(255,205,120,0.34)'); g.addColorStop(0.5, 'rgba(255,205,120,0.1)'); g.addColorStop(1, 'rgba(255,205,120,0)')
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
      }
      if (sn === 'shit' && !fogBlob && !wet && !snowing) { const g = ctx.createLinearGradient(0, H * 0.5, 0, H); g.addColorStop(0, 'rgba(190,205,215,0)'); g.addColorStop(1, 'rgba(190,205,215,0.2)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
      if (wx.kind === 'night') {
        for (const s of stars) { ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(tt * 1.1 + s.r)); ctx.fillStyle = '#f2d58a'; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 6.28); ctx.fill() }
        ctx.globalAlpha = 1; const mx = W * 0.86, my = H * 0.1
        const g = ctx.createRadialGradient(mx, my, 4, mx, my, 90); g.addColorStop(0, 'rgba(255,240,190,0.4)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(mx - 100, my - 100, 200, 200)
        ctx.fillStyle = 'rgba(250,238,200,0.95)'; ctx.strokeStyle = 'rgba(120,110,80,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mx, my, 16, 0, 6.28); ctx.fill(); ctx.stroke()
      }
      if (!fogT0) fogT0 = now
      // Fog, haze, bokeh and specks are thick on arrival; at ~10 s they vanish within ~1.5 s and only the snow crystals keep falling.
      const e = (() => { const u = Math.min(1, Math.max(0, ((now - fogT0) / 1000 - 10) / 1.5)); return u * u * (3 - 2 * u) })()
      const FM = fogBlob ? 1.8 * (1 - e) : snowing ? 1 - e : 1, SF = snowing ? 1 - e : 1
      for (const b of banks) {
        b.x += b.v * k; if (b.x > W + b.s * 2) b.x = -b.s * 2; if (b.x < -b.s * 2) b.x = W + b.s * 2
        const col = fogBlob || snowing ? '208,217,215' : wx.kind === 'cloud' ? '178,188,198' : '115,130,148'
        const y = b.y + Math.sin(tt * 0.12 + b.r) * 14
        ctx.save(); ctx.translate(b.x, y); ctx.scale(2.6, 1)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, b.s * 0.7); g.addColorStop(0, `rgba(${col},${b.a * FM})`); g.addColorStop(0.6, `rgba(${col},${b.a * 0.45 * FM})`); g.addColorStop(1, `rgba(${col},0)`)
        ctx.fillStyle = g; ctx.fillRect(-b.s * 0.7, -b.s * 0.7, b.s * 1.4, b.s * 1.4); ctx.restore()
      }
      if (fogBlob) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(208,217,211,${0.1 * FM})`); g.addColorStop(1, `rgba(208,217,211,${0.34 * FM})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
      if (wet) {
        // The wind drifts slowly and gusts a little, so the streaks lean the same way but never look mechanical.
        const lean = 0.16 + 0.05 * Math.sin(tt * 0.35) + 0.03 * Math.sin(tt * 1.3)
        ctx.lineCap = 'round'
        for (const layer of [far, near]) {
          const isNear = layer === near
          ctx.lineWidth = isNear ? 1.9 : 1
          for (const d of layer) {
            d.y += d.v * k; d.x -= d.v * lean * k
            if (d.y > H + 40) { d.y = -d.s - R() * 60; d.x = R() * (W + 240) }
            const x2 = d.x - d.s * lean, y2 = d.y + d.s
            const g = ctx.createLinearGradient(d.x, d.y, x2, y2); g.addColorStop(0, 'rgba(70,105,140,0)'); g.addColorStop(1, `rgba(70,105,140,${d.a})`)
            ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(x2, y2); ctx.stroke()
          }
        }
        for (let i = 0; i < glass.length; i++) {
          const d = glass[i]
          if (d.slide > 0) {
            const step = (60 + R() * 70) * k; d.y += step; d.x += (R() - 0.5) * 8 * k; d.slide -= k; d.trail.push({ x: d.x, y: d.y }); if (d.trail.length > 26) d.trail.shift()
            if (d.slide <= 0) d.wait = 0.6 + R() * 4
          } else if ((d.wait -= k) <= 0 && !reduce) d.slide = 0.25 + R() * 0.7
          if (d.y > H + 20) { glass[i] = mkDrop(); glass[i].y = -10; continue }
          if (d.trail.length > 1) { ctx.strokeStyle = 'rgba(80,115,150,0.2)'; ctx.lineWidth = d.r * 0.45; ctx.beginPath(); ctx.moveTo(d.trail[0].x, d.trail[0].y); for (const q of d.trail) ctx.lineTo(q.x, q.y); ctx.stroke() }
          const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.1, d.x, d.y, d.r)
          g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.55, 'rgba(150,180,205,0.2)'); g.addColorStop(1, 'rgba(60,90,125,0.38)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.85, d.r * 1.1, 0, 0, 6.28); ctx.fill()
        }
      }
      if (snowing) {
        if (hardSnow) {
          ctx.fillStyle = `rgba(18,34,72,${0.3 * SF})`; ctx.fillRect(0, 0, W, H)   // deep blue winter dusk, as in the photo
          const g = ctx.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, 'rgba(210,225,245,0)'); g.addColorStop(1, `rgba(210,225,245,${0.32 * SF})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
        }
        ctx.globalAlpha = SF
        const gust = 24 + 20 * Math.sin(tt * 0.3) + 9 * Math.sin(tt * 1.1)
        const step = (p: P, wind: number, sway: number) => {
          p.y += p.v * k; p.x += (gust * wind + Math.sin(tt * p.r + p.a) * sway) * k
          if (p.y > H + p.s) { p.y = -p.s; p.x = R() * (W + 200) - 100 } if (p.x > W + p.s) p.x -= W + p.s * 2
        }
        for (const p of bokeh) {   // out-of-focus discs: soft centre, slightly brighter rim
          step(p, 0.3, 14)
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s)
          g.addColorStop(0, `rgba(185,208,242,${p.c * 0.7})`); g.addColorStop(0.75, `rgba(200,220,248,${p.c})`); g.addColorStop(1, 'rgba(200,220,248,0)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill()
        }
        for (const p of specks) { step(p, 0.5, 10); ctx.fillStyle = `rgba(255,255,255,${p.c})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.28); ctx.fill() }
        for (const list of [crystals, bigs]) for (const p of list) {
          step(p, list === bigs ? 1 : 0.7, list === bigs ? 26 : 16); p.a += p.r * k
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.c
          ctx.drawImage(sprites[p.k ?? 0], -p.s / 2, -p.s / 2, p.s, p.s); ctx.restore()
        }
        ctx.globalAlpha = 1
      }
      if (storm && !reduce) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; flick = 2; nextFlash = 3 + R() * 5 } }
      if (flash > 0) { ctx.fillStyle = `rgba(238,243,255,${flash * 0.42})`; ctx.fillRect(0, 0, W, H); flash -= dt * 3.2; if (flash <= 0 && flick > 0) { flick--; flash = 0.6 } }
      for (const p of petals) {
        p.y += p.v * k; p.x += Math.sin(tt * 0.9 + p.a) * 22 * k + 8 * k; p.a += p.r * k
        if (p.y > H + 10) { p.y = -10; p.x = R() * W } if (p.x > W + 10) p.x = -10
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.abs(Math.cos(tt * 1.4 + p.a)) * 0.6 + 0.4)
        ctx.fillStyle = p.c < 0.5 ? 'rgba(236,110,145,0.85)' : 'rgba(245,160,50,0.85)'
        ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * 0.9, -p.s * 0.2, 0, p.s); ctx.quadraticCurveTo(-p.s * 0.9, -p.s * 0.2, 0, -p.s); ctx.fill(); ctx.restore()
      }
      for (const p of kash) {   // fluffy kash-flower plumes drifting on the autumn breeze
        p.x += p.v * k; p.y += (Math.sin(tt * 0.7 + p.a) * 9 - 3) * k; p.a += p.r * k * 0.3
        if (p.x > W + 30) { p.x = -30; p.y = R() * H } if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(tt * 0.5 + p.a) * 0.5 - 0.3)
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.9; ctx.beginPath()
        for (let i = -4; i <= 4; i++) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 1.6, -p.s * 0.6, i * 2.4, -p.s) }
        ctx.stroke(); ctx.strokeStyle = 'rgba(120,135,125,0.4)'; ctx.lineWidth = 0.6; ctx.beginPath()
        for (let i = -4; i <= 4; i++) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 1.6, -p.s * 0.6, i * 2.4, -p.s) }
        ctx.stroke(); ctx.restore()
      }
      for (const p of leaves) {   // a few dry leaves turning as they fall
        p.y += p.v * k; p.x += Math.sin(tt * 0.8 + p.a) * 28 * k; p.a += p.r * k
        if (p.y > H + 12) { p.y = -12; p.x = R() * W }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.abs(Math.cos(tt + p.a)) * 0.7 + 0.3)
        ctx.fillStyle = p.c < 0.5 ? 'rgba(176,104,40,0.85)' : 'rgba(205,150,45,0.85)'
        ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * 0.8, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * 0.8, 0, 0, -p.s); ctx.fill(); ctx.restore()
      }
    }
    raf = requestAnimationFrame(draw)
    const onVis = () => { visible = !document.hidden }
    window.addEventListener('resize', fit); document.addEventListener('visibilitychange', onVis)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); document.removeEventListener('visibilitychange', onVis) }
  }, [wx, active])
  if (!active) return null
  return <canvas ref={cv} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[40] h-full w-full" />
}

/** Label under the nav on the home page, with an on/off switch. */
export function WeatherChip() {
  const { t, lang } = useLang()
  const { wx, on, setOn } = useWeather()
  const label = `${lang === 'bn' ? SEASON_L[wx.season].bn : SEASON_L[wx.season].en} · ${lang === 'bn' ? KIND_L[wx.kind].bn : KIND_L[wx.kind].en}${wx.temp !== undefined ? ` · ${wx.temp}°C` : ''}`
  return (
    <p className="mb-3 flex flex-wrap items-center gap-2 text-xs text-cream/85 md:text-sm" title={wx.live ? t('Live weather, Birampur', 'বিরামপুরের আজকের আবহাওয়া') : t('Typical weather for this season', 'এই ঋতুর সাধারণ আবহাওয়া')}>
      <span className="inline-block rounded-full border border-cream/40 px-3 py-1">{wx.live ? t('Today in Birampur', 'আজ বিরামপুরে') : t('This season at the farm', 'ফার্মে এই ঋতুতে')}: {label}</span>
      <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="inline-block min-h-[32px] rounded-full border border-cream/40 bg-transparent px-3 py-1 hover:bg-cream/15">{on ? t('Effects: on', 'ইফেক্ট: চালু') : t('Effects: off', 'ইফেক্ট: বন্ধ')}</button>
    </p>
  )
}
