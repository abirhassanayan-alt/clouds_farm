import type { DB } from '../store/types'
import { defaultColors } from '../lib/theme'
export function seedDb(): DB {
  return {
    seq: 0,
    reviews: [],
    coupons: [],
    submissions: [],
    products: [
      { id: 'mango', category: 'fruit', imageKey: 'mango', price: 120, stock: null, availability: 'preorder',
        name: { en: 'Mango', bn: 'আম' }, unit: { en: 'per kg', bn: 'প্রতি কেজি' },
        desc: { en: 'Seasonal, organically grown Dinajpur mangoes, picked ripe and packed the same day.', bn: 'দিনাজপুরের মৌসুমি জৈব আম — পাকা অবস্থায় তুলে সেদিনই প্যাকিং।' },
        season: { en: 'May – July', bn: 'মে – জুলাই' } },
      { id: 'litchi', category: 'fruit', imageKey: 'litchi', price: 400, stock: null, availability: 'preorder',
        name: { en: 'Litchi', bn: 'লিচু' }, unit: { en: 'per 100 pcs', bn: 'প্রতি ১০০ পিস' },
        desc: { en: 'Chemical-free litchi, sweet and juicy, picked by hand in clusters.', bn: 'রাসায়নিকমুক্ত লিচু — রসে ভরা, মিষ্টি, হাতে বাছাই করা।' },
        season: { en: 'May – June', bn: 'মে – জুন' } },
      { id: 'papaya', category: 'fruit', imageKey: 'papaya', price: 50, stock: 200, availability: 'available',
        name: { en: 'Papaya', bn: 'পেঁপে' }, unit: { en: 'per kg', bn: 'প্রতি কেজি' },
        desc: { en: 'Farm-fresh papaya, naturally grown and sold straight from the orchard.', bn: 'বাগান থেকে সরাসরি তাজা, প্রাকৃতিকভাবে ফলানো পেঁপে।' },
        note: { en: '50% cheaper than market', bn: 'বাজারের চেয়ে ৫০% কম' },
        season: { en: 'Most of the year', bn: 'প্রায় সারা বছর' } },
      { id: 'shalbon', category: 'tour', imageKey: 'shalbon', price: 100, stock: null, availability: 'available',
        name: { en: 'Shalbon Nature Walk', bn: 'শালবন ভ্রমণ' }, unit: { en: 'per person', bn: 'প্রতি জন' },
        desc: { en: 'A guided walk through the Sal forest, with time for orchard photography.', bn: 'শালবনের ভেতর গাইডেড হাঁটা, সঙ্গে বাগানে ছবি তোলার সুযোগ।' },
        season: { en: 'All year', bn: 'সারা বছর' } },
      { id: 'daypass', category: 'tour', imageKey: 'farm', price: 250, stock: null, availability: 'available',
        name: { en: 'Farm Day Pass', bn: 'ফার্ম ডে পাস' }, unit: { en: 'per person', bn: 'প্রতি জন' },
        desc: { en: 'Forest walk, orchard tour and a light seasonal fruit tasting.', bn: 'শালবন ভ্রমণ, বাগান ঘুরে দেখা এবং মৌসুমি ফল চেখে দেখা।' },
        season: { en: 'All year', bn: 'সারা বছর' } },
    ],
    customers: [], txns: [], topups: [], orders: [],
    settings: { colors: { ...defaultColors }, images: {}, gallery: [] },
  }
}
