// Ready-to-connect backend configuration.
// The prototype runs entirely on localStorage ("local"). To go live, set `provider`
// to 'firebase' or 'supabase', fill the matching block, and implement the Database
// interface in ./db.ts for that provider. Authentication, wallet balances, orders and
// top-up approvals MUST be enforced server-side (security rules / row-level security).
export const backendConfig = {
  // Set at hosting time by config.js (window.CF_API_URL = the Supabase Edge Function address). Empty = demo mode on this browser only.
  provider: ((typeof window !== 'undefined' && (window as unknown as { CF_API_URL?: string }).CF_API_URL) ? 'supabase' : 'local') as 'local' | 'firebase' | 'supabase',
  firebase: { apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: '' },
  supabase: { url: (typeof window !== 'undefined' && (window as unknown as { CF_API_URL?: string }).CF_API_URL) || '', anonKey: '' },
  // Prototype-only admin credential (salted SHA-256). Replace with a real admin role on the server.
  admin: {
    username: '@ABIR1315',
    salt: 'cf-admin-salt',
    hash: 'aaa8eb04a9580e88ff4b4cc334cf458d34a5fb90b610f990f3771f973f303523',
  },
  // Farm bKash / Nagad numbers shown on the top-up form. Empty = "the farm will share the number".
  payNumbers: { bKash: '', Nagad: '' },
}
