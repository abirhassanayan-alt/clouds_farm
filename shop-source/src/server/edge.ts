// Supabase Edge Function entry point: connects the handler to the database table through PostgREST.
import { handle, type Store } from './handler'
declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): void }

const URL_ = Deno.env.get('SUPABASE_URL') ?? ''
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }
const store: Store = {
  async get() {
    const r = await fetch(`${URL_}/rest/v1/cf_state?id=eq.1&select=doc,version`, { headers: H })
    if (!r.ok) throw new Error('db read ' + r.status + ' ' + (await r.text()))
    const rows = await r.json()
    return rows[0] ? { doc: rows[0].doc, version: Number(rows[0].version) } : { doc: null, version: 0 }
  },
  async cas(expected, doc) {
    const r = await fetch(`${URL_}/rest/v1/rpc/cf_cas`, { method: 'POST', headers: H, body: JSON.stringify({ expected: expected ?? 0, newdoc: doc }) })
    if (!r.ok) throw new Error('db write ' + r.status + ' ' + (await r.text()))
    const v = await r.json()
    return v === null ? null : Number(v)
  },
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: CORS })
  let body: unknown
  try { body = await req.json() } catch { return new Response(JSON.stringify({ ok: false, error: { en: 'Bad request.', bn: 'ভুল অনুরোধ।' } }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } }) }
  const env = { adminUser: Deno.env.get('ADMIN_USER') ?? '', adminPass: Deno.env.get('ADMIN_PASS') ?? '', secret: Deno.env.get('TOKEN_SECRET') ?? '' }
  if (!env.secret || env.secret.length < 16 || !env.adminUser || !env.adminPass) {
    return new Response(JSON.stringify({ ok: false, error: { en: 'Server is not set up yet (secrets missing).', bn: 'সার্ভার এখনো সেটআপ হয়নি।' } }), { status: 500, headers: { ...CORS, 'Content-Type': 'application/json' } })
  }
  const out = await handle(body, store, env)
  return new Response(JSON.stringify(out.json), { status: out.status, headers: { ...CORS, 'Content-Type': 'application/json' } })
})
