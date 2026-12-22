// Server side of the shared database. It runs inside a Supabase Edge Function.
// The browser never sees other people's data and can never write the database directly:
// every change is re-run here with the same pure actions the app uses, after checking who is asking.
import { ACTIONS } from '../store/actions'
import { seedDb } from '../data/seed'
import { BOTH, CUSTOMER_ONLY, PUBLIC } from './roles'
import type { Customer, DB, L, Res } from '../store/types'

export type Store = {
  get(): Promise<{ doc: DB | null; version: number }>
  /** Writes `doc` only if the stored version still equals `expected` (null = nothing stored yet). Returns the new version, or null if someone else wrote first. */
  cas(expected: number | null, doc: DB): Promise<number | null>
}
export type Env = { adminUser: string; adminPass: string; secret: string; now?: () => number }
type Who = { role: 'customer'; id: string } | { role: 'admin' }
type Out = { status: number; json: unknown }

const err = (en: string, bn: string, status = 400, code?: string): Out => ({ status, json: { ok: false, error: { en, bn } satisfies L, code } })
const AUTH = () => err('Please log in again.', 'আবার লগইন করুন।', 401, 'auth')

// ---- who is asking (signed token) ----------------------------------------------------------
const enc = new TextEncoder()
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
async function hmac(secret: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))
}
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 }
async function mint(env: Env, who: Who, hours: number) {
  const body = b64(enc.encode(JSON.stringify({ ...who, exp: (env.now?.() ?? Date.now()) + hours * 3600_000 })))
  return body + '.' + b64(await hmac(env.secret, body))
}
async function verify(env: Env, token: unknown): Promise<Who | null> {
  if (typeof token !== 'string' || token.length > 400) return null
  const [body, sig] = token.split('.')
  if (!body || !sig || !same(b64(await hmac(env.secret, body)), sig)) return null
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64(body)))
    if (typeof p.exp !== 'number' || p.exp < (env.now?.() ?? Date.now())) return null
    if (p.role === 'admin') return { role: 'admin' }
    if (p.role === 'customer' && typeof p.id === 'string') return { role: 'customer', id: p.id }
  } catch { /* bad token */ }
  return null
}

// ---- what each person may see --------------------------------------------------------------
const blankPw = (c: Customer): Customer => ({ ...c, salt: '', hash: '' })
export function viewFor(db: DB, who: Who | null): DB {
  const pub: DB = { ...db, customers: [], orders: [], topups: [], txns: [], coupons: [], reviews: db.reviews.filter((r) => r.status === 'Approved'), submissions: db.submissions.filter((s) => s.status === 'Approved') }
  if (!who) return pub
  if (who.role === 'admin') return { ...db, customers: db.customers.map(blankPw) }
  const id = who.id
  return {
    ...pub,
    customers: db.customers.filter((c) => c.id === id).map(blankPw),
    orders: db.orders.filter((o) => o.customerId === id), topups: db.topups.filter((t) => t.customerId === id),
    txns: db.txns.filter((t) => t.customerId === id), coupons: db.coupons.filter((c) => c.customerId === id),
    reviews: db.reviews.filter((r) => r.status === 'Approved' || r.customerId === id),
    submissions: db.submissions.filter((s) => s.status === 'Approved' || s.customerId === id),
  }
}

// ---- who may run which action; identity always comes from the token, never from the request --
function bindArgs(name: string, args: unknown[], who: Who): unknown[] | null {
  if (!Array.isArray(args) || args.length > 8) return null
  const a = [...args]
  if (who.role === 'admin') return CUSTOMER_ONLY.has(name) ? null : a
  if (!CUSTOMER_ONLY.has(name) && !BOTH.has(name)) return null
  const id = who.id
  switch (name) {
    case 'updateProfile': case 'changePassword': return [id, ...a.slice(1)]
    case 'placeOrder': case 'requestTopUp': case 'submitReview': case 'submitProof': return [{ ...(a[0] as object), customerId: id }]
    case 'addCustomerReply': return [a[0], id, a[2]]
    case 'setOrderStatus': return [a[0], a[1], { customerId: id }]
  }
  return null
}

// ---- brute-force brake (per server instance; enough to make guessing impractical) ----------
const fails = new Map<string, { n: number; until: number }>()
function braked(key: string, now: number) { const f = fails.get(key); return f && f.until > now ? Math.ceil((f.until - now) / 1000) : 0 }
function failed(key: string, now: number) { const f = fails.get(key) ?? { n: 0, until: 0 }; f.n++; if (f.n >= 5) { f.n = 0; f.until = now + 60_000 } fails.set(key, f); if (fails.size > 5000) fails.clear() }

async function load(store: Store): Promise<{ doc: DB; version: number | null }> {
  const g = await store.get()
  return g.doc ? { doc: g.doc, version: g.version } : { doc: seedDb(), version: null }
}
/** Runs a change against the latest data and saves it; if someone else saved at the same moment, it simply runs again on top of their change. */
async function mutate<T>(store: Store, fn: (db: DB) => Res<T>): Promise<{ r: Res<T>; version: number } | null> {
  for (let i = 0; i < 6; i++) {
    const { doc, version } = await load(store)
    const r = fn(doc)
    if (!r.ok) return { r, version: version ?? 0 }
    const v = await store.cas(version, r.db)
    if (v !== null) return { r, version: v }
  }
  return null
}

export async function handle(body: any, store: Store, env: Env): Promise<Out> {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const now = env.now?.() ?? Date.now()
  const op = body?.op
  const reply = async (who: Who | null, extra: object = {}, since?: number) => {
    const { doc, version } = await load(store)
    if (since !== undefined && since === version) return { status: 200, json: { ok: true, unchanged: true, version, ...extra } }
    return { status: 200, json: { ok: true, version: version ?? 0, db: viewFor(doc, who), ...extra } }
  }
  try {
    if (op === 'view') {
      const who = body.token ? await verify(env, body.token) : null
      if (body.token && !who) return AUTH()
      if (who?.role === 'customer') { const { doc } = await load(store); if (!doc.customers.some((c) => c.id === who.id)) return AUTH() }
      return await reply(who, {}, typeof body.since === 'number' ? body.since : undefined)
    }
    if (op === 'adminLogin') {
      const key = 'admin', wait = braked(key, now)
      if (wait) return { status: 429, json: { ok: false, wait, error: { en: `Too many tries. Wait ${wait}s.`, bn: `অনেকবার ভুল হয়েছে। ${wait} সেকেন্ড অপেক্ষা করুন।` } } }
      const good = env.adminUser && env.adminPass && same(String(body.u ?? '').trim(), env.adminUser) && same(String(body.p ?? ''), env.adminPass)
      if (!good) { failed(key, now); return { status: 401, json: { ok: false, error: { en: 'Wrong username or password.', bn: 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।' } } } }
      fails.delete(key)
      const who: Who = { role: 'admin' }
      return await reply(who, { token: await mint(env, who, 12) })
    }
    if (op === 'login' || op === 'signup') {
      const key = 'c:' + String(body.phone ?? body.a?.phone ?? '').slice(0, 20), wait = braked(key, now)
      if (wait) return { status: 429, json: { ok: false, error: { en: `Too many tries. Wait ${wait}s.`, bn: `অনেকবার ভুল হয়েছে। ${wait} সেকেন্ড অপেক্ষা করুন।` } } }
      let id: string
      if (op === 'login') {
        const { doc } = await load(store)
        const r = ACTIONS.verifyLogin(doc, String(body.phone ?? ''), String(body.password ?? ''))
        if (!r.ok) { failed(key, now); return { status: 401, json: { ok: false, error: r.error } } }
        id = r.data as string
        if (doc.customers.find((c) => c.id === id)?.blocked) return err('This account is blocked. Please contact the farm.', 'এই অ্যাকাউন্ট ব্লক করা আছে। ফার্মের সাথে যোগাযোগ করুন।', 403)
      } else {
        const a = body.a ?? {}
        const m = await mutate(store, (d) => ACTIONS.signup(d, { name: String(a.name ?? ''), phone: String(a.phone ?? ''), password: String(a.password ?? ''), address: String(a.address ?? '') }))
        if (!m) return err('The farm is busy, please try again.', 'ফার্ম এখন ব্যস্ত, আবার চেষ্টা করুন।', 503)
        if (!m.r.ok) return { status: 400, json: { ok: false, error: m.r.error } }
        id = m.r.data as string
      }
      fails.delete(key)
      const who: Who = { role: 'customer', id }
      return await reply(who, { token: await mint(env, who, 24 * 30) })
    }
    if (op === 'act') {
      const who = await verify(env, body.token)
      if (!who) return AUTH()
      const name = String(body.name)
      const fn = Object.prototype.hasOwnProperty.call(ACTIONS, name) ? ACTIONS[name] : null
      if (!fn || PUBLIC.has(name)) return err('Unknown action.', 'অজানা কাজ।')
      const args = bindArgs(name, body.args, who)
      if (!args) return err('Not allowed.', 'অনুমতি নেই।', 403)
      if (who.role === 'customer') {
        const { doc } = await load(store)
        const me = doc.customers.find((c) => c.id === who.id)
        if (!me) return AUTH()
        if (me.blocked) return err('This account is blocked. Please contact the farm.', 'এই অ্যাকাউন্ট ব্লক করা আছে। ফার্মের সাথে যোগাযোগ করুন।', 403)
      }
      const m = await mutate(store, (d) => fn(d, ...args) as Res<unknown>)
      if (!m) return err('The farm is busy, please try again.', 'ফার্ম এখন ব্যস্ত, আবার চেষ্টা করুন।', 503)
      if (!m.r.ok) return { status: 200, json: { ok: false, error: m.r.error } }
      const { doc } = await load(store)
      return { status: 200, json: { ok: true, version: m.version, data: m.r.data, db: viewFor(doc, who) } }
    }
    return err('Bad request.', 'ভুল অনুরোধ।')
  } catch (e) {
    console.error(e)
    return err('Something went wrong on the server.', 'সার্ভারে সমস্যা হয়েছে।', 500)
  }
}
