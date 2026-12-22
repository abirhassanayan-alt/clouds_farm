const BN = '০১২৩৪৫৬৭৮৯'
export function normPhone(raw: string): string {
  let s = raw.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/[\s\-()]/g, '')
  if (s.startsWith('+880')) s = '0' + s.slice(4)
  else if (s.startsWith('880')) s = '0' + s.slice(3)
  return s
}
export const validPhone = (p: string) => /^01[3-9]\d{8}$/.test(p)
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
