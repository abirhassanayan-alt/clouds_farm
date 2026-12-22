import type { Colors } from '../store/types'
export const defaultColors: Colors = { cream: '#F5F2EB', cream2: '#ECE6D8', forest: '#16261D', forest2: '#22382B', terra: '#B4452C', char: '#23211E' }
export const hexOk = (h: string) => /^#[0-9a-fA-F]{6}$/.test(h)
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}` }
export function applyTheme(c: Colors) {
  const st = document.documentElement.style
  ;(Object.keys(c) as (keyof Colors)[]).forEach((k) => { if (hexOk(c[k])) st.setProperty('--c-' + k, rgb(c[k])) })
}

export const colorTemplates: { id: string; name: { en: string; bn: string }; colors: Colors }[] = [
  { id: 'forest', name: { en: 'Classic Forest', bn: 'ক্লাসিক ফরেস্ট' }, colors: { ...defaultColors } },
  { id: 'mango', name: { en: 'Mango Sun', bn: 'আমের রোদ' }, colors: { cream: '#FFF8E7', cream2: '#FBEBC4', forest: '#3D2B0F', forest2: '#5A4220', terra: '#D9822B', char: '#2B2216' } },
  { id: 'litchi', name: { en: 'Litchi Blush', bn: 'লিচুর গোলাপি' }, colors: { cream: '#FFF3F1', cream2: '#FBE1DC', forest: '#4A1626', forest2: '#692238', terra: '#C2334D', char: '#2A1A1E' } },
  { id: 'papaya', name: { en: 'Papaya Orange', bn: 'পেঁপের কমলা' }, colors: { cream: '#FFF6EA', cream2: '#FFE6C7', forest: '#2F4A1E', forest2: '#44662C', terra: '#E4572E', char: '#2A261F' } },
  { id: 'sky', name: { en: 'Morning Sky', bn: 'ভোরের আকাশ' }, colors: { cream: '#F1F6F9', cream2: '#DDE9F0', forest: '#12303F', forest2: '#1D4A60', terra: '#D1603D', char: '#1B2A33' } },
  { id: 'earth', name: { en: 'Warm Earth', bn: 'মাটির রং' }, colors: { cream: '#F6EFE6', cream2: '#EADCC9', forest: '#3A2A22', forest2: '#56413A', terra: '#A8432A', char: '#2A211C' } },
]
