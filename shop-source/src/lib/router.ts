import { useEffect, useState } from 'react'
export type Route = '' | 'fruits' | 'agri-tourism' | 'login' | 'account' | 'admin'
const ROUTES: Route[] = ['', 'fruits', 'agri-tourism', 'login', 'account', 'admin']
function read(): Route {
  const h = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#\/?/, '')
  return (ROUTES as string[]).includes(h) ? (h as Route) : ''
}
export function navigate(r: Route) {
  if (read() === r) { window.scrollTo({ top: 0 }); return }
  window.location.hash = r
}
export function useRoute(): Route {
  const [r, setR] = useState<Route>(read)
  useEffect(() => {
    const on = () => { setR(read()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return r
}
export const hrefOf = (r: Route) => '#' + r
