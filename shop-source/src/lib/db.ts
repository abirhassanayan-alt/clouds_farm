import { backendConfig } from './backend.config'
import { storage } from './storage'
import { defaultColors } from './theme'
import { seedDb } from '../data/seed'
import type { DB } from '../store/types'

// Swap this interface's implementation to connect Firebase / Supabase.
export interface Database { load(): DB; save(db: DB): boolean }

const KEY = 'cf_db_v2'
const localDatabase: Database = {
  load() {
    try {
      const raw = storage.get(KEY)
      if (raw) {
        const d = JSON.parse(raw) as DB
        if (d && Array.isArray(d.customers) && Array.isArray(d.products) && Array.isArray(d.orders)) {
          return { ...d, reviews: Array.isArray(d.reviews) ? d.reviews : [], coupons: Array.isArray(d.coupons) ? d.coupons : [], submissions: Array.isArray(d.submissions) ? d.submissions : [], settings: { colors: { ...defaultColors, ...(d.settings?.colors ?? {}) }, images: d.settings?.images ?? {}, gallery: d.settings?.gallery ?? [] } }
        }
      }
    } catch { /* corrupted: fall back to seed */ }
    const s = seedDb(); storage.set(KEY, JSON.stringify(s)); return s
  },
  save(db) { return storage.set(KEY, JSON.stringify(db)) },
}

export function createDatabase(): Database {
  if (backendConfig.provider !== 'local') {
    console.warn(`[Clouds Farm] "${backendConfig.provider}" adapter is not implemented yet — using local storage.`)
  }
  return localDatabase
}
