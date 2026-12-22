// Safe storage: localStorage/sessionStorage may be missing or throw in sandboxed contexts.
const mem: Record<string, string> = {}
type Kind = 'local' | 'session'
function backend(kind: Kind): Storage | null {
  try {
    const s = kind === 'local' ? window.localStorage : window.sessionStorage
    const k = '__cf_probe'
    s.setItem(k, '1')
    s.removeItem(k)
    return s
  } catch {
    return null
  }
}
export const storage = {
  get(key: string, kind: Kind = 'local'): string | null {
    const s = backend(kind)
    try {
      if (s) return s.getItem(key)
    } catch { /* fall through */ }
    return kind + ':' + key in mem ? mem[kind + ':' + key] : null
  },
  // Returns false only when real storage exists but refused the write (e.g. it is full).
  set(key: string, value: string, kind: Kind = 'local'): boolean {
    const s = backend(kind)
    if (s) {
      try { s.setItem(key, value); return true } catch { mem[kind + ':' + key] = value; return false }
    }
    mem[kind + ':' + key] = value
    return true
  },
  del(key: string, kind: Kind = 'local') {
    const s = backend(kind)
    try { if (s) s.removeItem(key) } catch { /* ignore */ }
    delete mem[kind + ':' + key]
  },
}
