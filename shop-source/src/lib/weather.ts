// Bangladesh's six seasons (Bengali calendar, revised) and the weather shown behind the home-page title.
export type Season = 'grisma' | 'borsha' | 'shorot' | 'hemonto' | 'shit' | 'boshonto'
export type Kind = 'sun' | 'cloud' | 'rain' | 'storm' | 'fog' | 'night' | 'snow'
export type Wx = { kind: Kind; season: Season; temp?: number; live: boolean }

export const SEASON_L: Record<Season, { en: string; bn: string }> = {
  grisma: { en: 'Summer (Grishmo)', bn: 'গ্রীষ্ম' }, borsha: { en: 'Monsoon (Borsha)', bn: 'বর্ষা' }, shorot: { en: 'Autumn (Shorot)', bn: 'শরৎ' },
  hemonto: { en: 'Late autumn (Hemonto)', bn: 'হেমন্ত' }, shit: { en: 'Winter (Shit)', bn: 'শীত' }, boshonto: { en: 'Spring (Boshonto)', bn: 'বসন্ত' },
}
export const KIND_L: Record<Kind, { en: string; bn: string }> = {
  sun: { en: 'Sunny', bn: 'রোদ' }, cloud: { en: 'Cloudy', bn: 'মেঘলা' }, rain: { en: 'Rain', bn: 'বৃষ্টি' },
  storm: { en: 'Thunderstorm', bn: 'বজ্রবৃষ্টি' }, fog: { en: 'Foggy', bn: 'কুয়াশা' }, snow: { en: 'Heavy snowfall', bn: 'প্রবল তুষারপাত' }, night: { en: 'Clear night', bn: 'তারাভরা রাত' },
}

/** Current date and hour in Bangladesh, whatever the visitor's own time zone is. */
function dhaka() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hour12: false }).formatToParts(new Date())
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0)
  return { y: n('year'), m: n('month'), d: n('day'), h: n('hour') % 24 }
}

export function seasonOf(m: number, d: number): Season {
  const k = m * 100 + d   // season changes around the 14th–16th of every second month
  if (k >= 414 && k < 615) return 'grisma'
  if (k >= 615 && k < 816) return 'borsha'
  if (k >= 816 && k < 1016) return 'shorot'
  if (k >= 1016 && k < 1215) return 'hemonto'
  if (k >= 1215 || k < 214) return 'shit'
  return 'boshonto'
}

const ODDS: Record<Season, [Kind, number][]> = {
  grisma: [['sun', 0.5], ['cloud', 0.2], ['storm', 0.2], ['rain', 0.1]],
  borsha: [['rain', 0.45], ['storm', 0.15], ['cloud', 0.3], ['sun', 0.1]],
  shorot: [['sun', 0.4], ['cloud', 0.35], ['rain', 0.25]],
  hemonto: [['fog', 0.3], ['sun', 0.45], ['cloud', 0.25]],
  shit: [['snow', 0.4], ['fog', 0.3], ['cloud', 0.1], ['sun', 0.2]],
  boshonto: [['sun', 0.6], ['cloud', 0.25], ['rain', 0.15]],
}
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/** Same for every visitor on the same day: the typical weather for the season, picked by the date. */
export function seasonal(): Wx {
  const n = dhaka(), season = seasonOf(n.m, n.d)
  const r = rng(n.y * 10000 + n.m * 100 + n.d)()
  let acc = 0, kind: Kind = 'sun'
  for (const [k, p] of ODDS[season]) { acc += p; if (r < acc) { kind = k; break } }
  const day = n.h >= 6 && n.h < 18
  if (!day && (kind === 'sun' || kind === 'cloud')) kind = kind === 'sun' ? 'night' : 'cloud'
  return { kind, season, live: false }
}

/** Real weather for Birampur from Open-Meteo. It works on your own website; inside Claude's preview the network is blocked, so the caller keeps the seasonal one. */
export async function liveWeather(): Promise<Wx | null> {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000)
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=25.93&longitude=88.97&current=weather_code,is_day,temperature_2m&timezone=Asia%2FDhaka', { signal: ctl.signal })
    clearTimeout(to)
    if (!r.ok) return null
    const c = (await r.json()).current
    const code = Number(c.weather_code), day = c.is_day === 1, n = dhaka()
    let kind: Kind = code <= 1 ? (day ? 'sun' : 'night') : code <= 3 ? 'cloud' : code === 45 || code === 48 ? 'fog' : code >= 95 ? 'storm' : (code >= 51 && code <= 67) || (code >= 80 && code <= 82) ? 'rain' : 'cloud'
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) kind = 'snow'
    return { kind, season: seasonOf(n.m, n.d), temp: Math.round(Number(c.temperature_2m)), live: true }
  } catch { return null }
}
