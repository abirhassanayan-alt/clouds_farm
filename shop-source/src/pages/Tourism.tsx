import { Media } from '../components/Media'
import { PageHead } from '../components/ui'
import { farmMedia } from '../data/farmMedia'
import { useLang } from '../lib/lang'
import { ProductGrid } from './Fruits'

export function Tourism() {
  const { t } = useLang()
  return (
    <>
      <PageHead eyebrow={t('Agri-Tourism', 'কৃষি পর্যটন')} title={t('Shalbon & Agri-Tourism', 'শালবন ও ট্যুরিজম')} sub={t('Peaceful, budget-friendly day visits: Sal forest walks, orchard photography and quiet time in nature.', 'শান্ত, সাশ্রয়ী দিনের ভ্রমণ: শালবনে হাঁটা, বাগানে ছবি তোলা আর নিরিবিলি প্রকৃতি।')} />
      <div className="mx-auto mb-12 max-w-6xl px-5"><Media item={farmMedia.shalbon} ratio="video" className="rounded-3xl" eager /></div>
      <ProductGrid category="tour" />
    </>
  )
}
