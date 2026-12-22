import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { backendConfig } from '../lib/backend.config'
import { createDatabase } from '../lib/db'
import { hashPassword } from '../lib/hash'
import { storage } from '../lib/storage'
import { applyTheme } from '../lib/theme'
import { seedDb } from '../data/seed'
import { CUSTOMER_ONLY } from '../server/roles'
import * as A from './actions'
import type { Customer, DB, L, Res } from './types'

type Ctx = {
  db: DB
  me: Customer | null
  isAdmin: boolean
  run: <T,>(fn: (db: DB) => Res<T>) => Res<T>
  /** Like run, but waits for the server's answer (needed when the browser cannot check the result itself, e.g. passwords). */
  runAsync: <T,>(fn: (db: DB) => Res<T>) => Promise<Res<T>>
  login: (phone: string, password: string) => Promise<Res<string>>
  signup: (a: { name: string; phone: string; password: string; address: string }) => Promise<Res<string>>
  logout: () => void
  adminLogin: (u: string, p: string) => Promise<{ ok: boolean; wait?: number }>
  adminLogout: () => void
  saveOk: boolean
  shared: boolean
}
const C = createContext<Ctx | null>(null)
const database = createDatabase()
const remote = backendConfig.provider === 'supabase'
const API = backendConfig.supabase.url
const T_CUST = 'cf_token', T_ADMIN = 'cf_atoken'
const tokenId = (t: string | null) => { try { return t ? (JSON.parse(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))) as { id?: string }).id ?? null : null } catch { return null } }
const syncError = (e: L) => window.dispatchEvent(new CustomEvent('cf-sync-error', { detail: e }))
const NET: L = { en: 'Could not reach the farm server. Check your internet and try again.', bn: 'ফার্মের সার্ভারে যোগাযোগ করা যাচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করুন।' }

type Reply = { ok: boolean; db?: DB; version?: number; token?: string; data?: unknown; unchanged?: boolean; error?: L; wait?: number; code?: string }
async function post(body: object): Promise<Reply> {
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const j = (await r.json()) as Reply
    return { ...j, ok: !!j.ok }
  } catch { return { ok: false, error: NET, code: 'net' } }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const ref = useRef<DB>(remote ? seedDb() : database.load())
  const [db, setDb] = useState<DB>(ref.current)
  const [sid, setSid] = useState<string | null>(() => (remote ? tokenId(storage.get(T_CUST)) : storage.get('cf_session')))
  const [isAdmin, setAdmin] = useState(() => (remote ? !!storage.get(T_ADMIN, 'session') : storage.get('cf_admin', 'session') === '1'))
  const [saveOk, setSaveOk] = useState(true)
  const [ready, setReady] = useState(!remote)
  const [offline, setOffline] = useState(false)
  useEffect(() => { applyTheme(db.settings.colors) }, [db.settings.colors])
  const fails = useRef({ n: 0, until: 0 })

  // ---------- shared-database plumbing ----------
  const version = useRef(-1)
  const pending = useRef(0)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const adminToken = () => storage.get(T_ADMIN, 'session')
  const custToken = () => storage.get(T_CUST)
  const viewToken = () => adminToken() ?? custToken()
  const adopt = (db: DB, v?: number) => { ref.current = db; setDb(db); if (v !== undefined) version.current = v }
  const dropTokens = () => { storage.del(T_CUST); storage.del(T_ADMIN, 'session'); setSid(null); setAdmin(false) }

  const refresh = useCallback(async (force = false) => {
    if (pending.current > 0) return
    const r = await post({ op: 'view', token: viewToken(), since: force ? undefined : version.current })
    if (pending.current > 0) return
    if (r.ok && r.unchanged) { setOffline(false); return }
    if (r.ok && r.db) { setOffline(false); adopt(r.db, r.version); setReady(true); return }
    if (r.code === 'auth') { dropTokens(); version.current = -1; void refresh(true); return }
    if (r.code === 'net' && !ready) setOffline(true)
  }, [ready])

  useEffect(() => {
    if (!remote) return
    void refresh(true)
    const id = window.setInterval(() => { if (!document.hidden) void refresh() }, 12000)
    const onVis = () => { if (!document.hidden) void refresh() }
    document.addEventListener('visibilitychange', onVis)
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', onVis) }
  }, [refresh])

  /** Sends one recorded action to the server, in order, and returns its answer. */
  const send = (call: { name: string; args: unknown[] }): Promise<Reply> => {
    pending.current++
    const job = queue.current.then(async () => {
      const token = CUSTOMER_ONLY.has(call.name) ? custToken() : adminToken() ?? custToken()
      const r = await post({ op: 'act', token, name: call.name, args: call.args })
      pending.current--
      if (r.ok && r.db) { if (pending.current === 0) adopt(r.db, r.version) }
      else {
        if (r.code === 'auth') { dropTokens(); version.current = -1 }
        if (r.error) syncError(r.error)
        if (pending.current === 0) { version.current = -1; void refresh(true) }
      }
      return r
    })
    queue.current = job.catch(() => undefined)
    return job
  }

  // Runs a pure action against the latest state exactly once (no side effects in setState updaters).
  // In shared mode the screen updates at once; the server then re-runs the same action and its result replaces ours.
  const run = useCallback(<T,>(fn: (d: DB) => Res<T>): Res<T> => {
    const r = fn(ref.current)
    const call = A.takeCall()
    if (r.ok) {
      ref.current = r.db; setDb(r.db)
      if (remote) { if (call) void send(call) } else setSaveOk(database.save(r.db))
    }
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const runAsync = useCallback(async <T,>(fn: (d: DB) => Res<T>): Promise<Res<T>> => {
    if (!remote) return run(fn)
    fn(ref.current)   // only to record which action and arguments were asked for
    const call = A.takeCall()
    if (!call) return { ok: false, error: { en: 'Something went wrong.', bn: 'কিছু ভুল হয়েছে।' } }
    const r = await send(call)
    if (r.ok && r.db) return { ok: true, db: r.db, data: r.data as T }
    return { ok: false, error: r.error ?? NET }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])

  const startSession = (id: string) => { storage.set('cf_session', id); setSid(id) }
  const remoteIn = async (op: 'login' | 'signup', body: object): Promise<Res<string>> => {
    const r = await post({ op, ...body })
    if (r.ok && r.token && r.db) {
      storage.set(T_CUST, r.token); setSid(tokenId(r.token)); adopt(r.db, r.version)
      return { ok: true, db: r.db, data: tokenId(r.token) ?? '' }
    }
    return { ok: false, error: r.error ?? NET }
  }

  const value = useMemo<Ctx>(() => ({
    db, isAdmin, run, runAsync, shared: remote,
    me: db.customers.find((c) => c.id === sid) ?? null,
    login: async (phone, pw) => {
      if (remote) return remoteIn('login', { phone, password: pw })
      const r = A.verifyLogin(ref.current, phone, pw)
      if (r.ok) startSession(r.data)
      return r
    },
    signup: async (a) => {
      if (remote) return remoteIn('signup', { a })
      const r = run((d) => A.signup(d, a))
      if (r.ok) startSession(r.data)
      return r
    },
    logout: () => {
      if (remote) { storage.del(T_CUST); setSid(null); version.current = -1; void refresh(true); return }
      storage.del('cf_session'); setSid(null)
    },
    adminLogin: async (u, p) => {
      const now = Date.now()
      if (now < fails.current.until) return { ok: false, wait: Math.ceil((fails.current.until - now) / 1000) }
      if (remote) {
        const r = await post({ op: 'adminLogin', u, p })
        if (r.ok && r.token && r.db) { storage.set(T_ADMIN, r.token, 'session'); setAdmin(true); adopt(r.db, r.version); return { ok: true } }
        return { ok: false, wait: r.wait }
      }
      const cfg = backendConfig.admin
      if (u.trim() === cfg.username && hashPassword(cfg.salt, p) === cfg.hash) {
        fails.current = { n: 0, until: 0 }
        storage.set('cf_admin', '1', 'session'); setAdmin(true)
        return { ok: true }
      }
      fails.current.n += 1
      if (fails.current.n >= 5) { fails.current = { n: 0, until: now + 30000 }; return { ok: false, wait: 30 } }
      return { ok: false }
    },
    adminLogout: () => {
      if (remote) { storage.del(T_ADMIN, 'session'); setAdmin(false); version.current = -1; void refresh(true); return }
      storage.del('cf_admin', 'session'); setAdmin(false)
    },
    saveOk,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [db, sid, isAdmin, run, runAsync, saveOk, refresh])

  if (remote && !ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f2e9] px-6 text-center text-[#17382c]">
        <div>
          <p className="font-serif text-2xl">Clouds Farm</p>
          <p className="mt-3 text-sm">{offline ? 'ফার্মের সার্ভারে যোগাযোগ করা যাচ্ছে না। / Could not reach the server.' : 'লোড হচ্ছে… / Loading…'}</p>
          {offline && <button className="mt-4 rounded-full border border-[#17382c] px-5 py-2 text-sm" onClick={() => { setOffline(false); void refresh(true) }}>আবার চেষ্টা করুন / Try again</button>}
        </div>
      </div>
    )
  }
  return <C.Provider value={value}>{children}</C.Provider>
}
export function useStore() {
  const v = useContext(C)
  if (!v) throw new Error('StoreProvider missing')
  return v
}

// Returns the owner's replacement for a built-in site photo, if one was set in the admin panel.
export function useImg(src: string) {
  const { db } = useStore()
  return db.settings.images[src] ?? src
}
