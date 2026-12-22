// All imagery is centralised here. Replace any `src` with your own file (drop it in public/media/)
// and the layout will not shift: every <Media> is locked to an aspect ratio.
import type { L } from '../lib/lang'
export type Ratio = 'video' | 'portrait' | 'square'
export type MediaItem = { src: string; alt: L }
export const farmMedia = {
  hero: { video: 'media/hero.mp4', poster: 'media/hero.jpg', alt: { en: 'Aerial view of Clouds Farm orchards and Sal forest', bn: 'ক্লাউডস ফার্মের বাগান ও শালবনের আকাশ থেকে দৃশ্য' } as L },
  mango: { src: 'media/mango.jpg', alt: { en: 'Ripe mango', bn: 'পাকা আম' } } as MediaItem,
  litchi: { src: 'media/litchi.jpg', alt: { en: 'Peeled litchi', bn: 'খোসা ছাড়ানো লিচু' } } as MediaItem,
  papaya: { src: 'media/papaya.jpg', alt: { en: 'Papaya on a wooden crate', bn: 'কাঠের ক্রেটে পেঁপে' } } as MediaItem,
  shalbon: { src: 'media/aerial-16.jpg', alt: { en: 'Sal forest from above', bn: 'উপর থেকে শালবন' } } as MediaItem,
  farm: { src: 'media/aerial-33.jpg', alt: { en: 'Orchard rows at Clouds Farm', bn: 'ক্লাউডস ফার্মের বাগানের সারি' } } as MediaItem,
  village: { src: 'media/aerial-24.jpg', alt: { en: 'Orchards and village near Birampur', bn: 'বিরামপুরের বাগান ও গ্রাম' } } as MediaItem,
  fields: { src: 'media/aerial-8.jpg', alt: { en: 'Fields and orchard from the air', bn: 'আকাশ থেকে মাঠ ও বাগান' } } as MediaItem,
}
export type ImageKey = 'mango' | 'litchi' | 'papaya' | 'shalbon' | 'farm'
export const imageKeys: ImageKey[] = ['mango', 'litchi', 'papaya', 'shalbon', 'farm']
export const productImage = (k: ImageKey): MediaItem => farmMedia[k]
export const productMedia = (p: { image?: string; imageKey: ImageKey; name: L }): MediaItem => (p.image ? { src: p.image, alt: p.name } : farmMedia[p.imageKey])

// Built-in photos the owner can replace from the admin panel (Site tab).
export const editableImages: { src: string; label: L }[] = [
  { src: farmMedia.hero.poster, label: { en: 'Home video cover', bn: 'হোম ভিডিওর কভার' } },
  { src: farmMedia.shalbon.src, label: { en: 'Shalbon forest', bn: 'শালবন' } },
  { src: farmMedia.farm.src, label: { en: 'Orchard rows', bn: 'বাগানের সারি' } },
  { src: farmMedia.village.src, label: { en: 'Orchard and village', bn: 'বাগান ও গ্রাম' } },
  { src: farmMedia.fields.src, label: { en: 'Fields from the air', bn: 'আকাশ থেকে মাঠ' } },
  { src: farmMedia.mango.src, label: { en: 'Mango', bn: 'আম' } },
  { src: farmMedia.litchi.src, label: { en: 'Litchi', bn: 'লিচু' } },
  { src: farmMedia.papaya.src, label: { en: 'Papaya', bn: 'পেঁপে' } },
]

export const gallery: { item: MediaItem; ratio: Ratio }[] = [
  { item: farmMedia.fields, ratio: 'video' },
  { item: farmMedia.papaya, ratio: 'portrait' },
  { item: farmMedia.farm, ratio: 'portrait' },
  { item: farmMedia.village, ratio: 'video' },
  { item: farmMedia.litchi, ratio: 'portrait' },
  { item: farmMedia.mango, ratio: 'portrait' },
]

export const storySteps: { src: string; title: L; text: L }[] = [
  { src: 'media/story/image_01_orchard_prep.webp', title: { en: 'Orchard care', bn: 'বাগানের যত্ন' }, text: { en: 'The orchard is tended by hand through the year, with natural compost and no chemical sprays.', bn: 'সারা বছর হাতে বাগানের যত্ন — প্রাকৃতিক জৈব সার, কোনো রাসায়নিক স্প্রে নয়।' } },
  { src: 'media/story/image_02_pole_picking.webp', title: { en: 'Picked by hand', bn: 'হাতে তোলা' }, text: { en: 'Fruit is picked at the right ripeness with a pole and net, so it is never dropped or bruised.', bn: 'সঠিক পাকা অবস্থায় বাঁশ ও জাল দিয়ে তোলা হয়, তাই ফল পড়ে থেঁতলায় না।' } },
  { src: 'media/story/image_06_mat_sorting.webp', title: { en: 'Sorted on the mat', bn: 'বাছাই' }, text: { en: 'Every fruit is checked and sorted by size and colour before it is packed.', bn: 'প্যাকিংয়ের আগে প্রতিটি ফল দেখে আকার ও রং অনুযায়ী বাছাই করা হয়।' } },
  { src: 'media/story/image_07_crate_packing.webp', title: { en: 'Packed the same day', bn: 'সেদিনই প্যাকিং' }, text: { en: 'Packed into crates with care, the same day it was picked.', bn: 'যেদিন তোলা, সেদিনই যত্ন করে ক্রেটে প্যাক।' } },
  { src: 'media/story/image_09_van_loading.webp', title: { en: 'On the van', bn: 'গাড়িতে তোলা' }, text: { en: 'Crates are loaded for the road so the fruit arrives fresh.', bn: 'ফল যেন তাজা পৌঁছায়, তাই যত্ন করে গাড়িতে তোলা হয়।' } },
  { src: 'media/story/image_14_highway_departure.webp', title: { en: 'To your door', bn: 'আপনার দরজায়' }, text: { en: 'From Birampur to your door, straight from our orchard.', bn: 'বিরামপুর থেকে সরাসরি আপনার দরজায়।' } },
]
