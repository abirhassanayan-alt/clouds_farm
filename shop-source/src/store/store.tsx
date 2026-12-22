import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { backendConfig } from '../lib/backend.config'
import { createDatabase } from '../lib/db'
import { hashPassword } from '../lib/hash'
import { storage } from '../lib/storage'
import { applyTheme } from '../lib/theme'
import * as A from './actions'
import type { Customer, DB, Res } from './types'

type Ctx = {
  db: DB
  me: Customer | null
  isAdmin: boolean
  run: <T,>(fn: (db: DB) => Res<T>) => Res<T>
  login: (phone: string, password: string) => Res<string>
  signup: (a: { name: string; phone: string; password: string; address: string }) => Res<string>
  logout: () => void
  adminLogin: (u: string, p: string) => { ok: boolean; wait?: number }
  adminLogout: () => void
  saveOk: boolean
}
const C = createContext<Ctx | null>(null)
const database = createDatabase()

export function StoreProvider({ children }: { children: ReactNode }) {
  const ref = useRef<DB>(database.load())
  const [db, setDb] = useState<DB>(ref.current)
  const [sid, setSid] = useState<string | null>(() => storage.get('cf_session'))
  const [isAdmin, setAdmin] = useState(() => storage.get('cf_admin', 'session') === '1')
  const [saveOk, setSaveOk] = useState(true)
  useEffect(() => { applyTheme(db.settings.colors) }, [db.settings.colors])
  const fails = useRef({ n: 0, until: 0 })

  // Runs a pure action against the latest state exactly once (no side effects in setState updaters).
  const run = useCallback(<T,>(fn: (d: DB) => Res<T>): Res<T> => {
    const r = fn(ref.current)
    if (r.ok) { ref.current = r.db; setDb(r.db); setSaveOk(database.save(r.db)) }
    return r
  }, [])
  const startSession = (id: string) => { storage.set('cf_session', id); setSid(id) }

  const value = useMemo<Ctx>(() => ({
    db, isAdmin, run,
    me: db.customers.find((c) => c.id === sid) ?? null,
    login: (phone, pw) => {
      const r = A.verifyLogin(ref.current, phone, pw)
      if (r.ok) startSession(r.data)
      return r
    },
    signup: (a) => {
      const r = run((d) => A.signup(d, a))
      if (r.ok) startSession(r.data)
      return r
    },
    logout: () => { storage.del('cf_session'); setSid(null) },
    adminLogin: (u, p) => {
      const now = Date.now()
      if (now < fails.current.until) return { ok: false, wait: Math.ceil((fails.current.until - now) / 1000) }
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
    adminLogout: () => { storage.del('cf_admin', 'session'); setAdmin(false) },
    saveOk,
  }), [db, sid, isAdmin, run, saveOk])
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
