import { Copy } from 'lucide-react'
import { useLang } from '../lib/lang'
import type { Order } from '../store/types'
import { StatusPill, useToast } from './ui'

export function Invoice({ o }: { o: Order }) {
  const { t, l, money, num, date } = useLang()
  const toast = useToast()
  const payL = o.payment === 'Wallet' ? t('Wallet', 'ওয়ালেট') : (o.kind === 'booking' ? t('Cash at farm', 'ফার্মে ক্যাশ') : t('Cash on Delivery', 'ক্যাশ অন ডেলিভারি'))
  const rows: [string, string][] = [
    [t('Customer', 'গ্রাহক'), `${o.customerName} · ${o.phone}`],
    o.kind === 'booking' ? [t('Visit date', 'ভ্রমণের তারিখ'), date(o.visitDate ?? '')] : [t('Delivery address', 'ডেলিভারি ঠিকানা'), o.address],
    [t('Payment', 'পেমেন্ট'), payL],
  ]
  const copy = async () => {
    const text = [`Clouds Farm (ক্লাউডস ফার্ম)`, `${t('Invoice', 'ইনভয়েস')} ${o.id}`, date(o.date), ...rows.map(([a, b]) => `${a}: ${b}`),
      `${l(o.productName)} × ${num(o.qty)} @ ${money(o.unitPrice)} (${l(o.unit)})`, `${t('Total', 'মোট')}: ${money(o.total)}`].join('\n')
    try { await navigator.clipboard.writeText(text); toast(t('Invoice copied', 'ইনভয়েস কপি হয়েছে')) }
    catch { toast(t('Copy is not available here', 'এখানে কপি করা যাচ্ছে না'), 'err') }
  }
  return (
    <div className="rounded-2xl border border-forest/15 bg-white p-5">
      <div className="flex items-start justify-between gap-3 border-b border-dashed border-forest/20 pb-4">
        <div>
          <p className="font-display text-xl text-forest">Clouds Farm</p>
          <p className="text-sm text-char/70">ক্লাউডস ফার্ম · Birampur, Dinajpur</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">{o.id}</p>
          <p className="text-char/60">{date(o.date)}</p>
          <div className="mt-1"><StatusPill s={o.status} /></div>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4"><dt className="text-char/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 rounded-xl bg-cream p-3 text-sm">
        <div className="flex justify-between gap-3">
          <span>{l(o.productName)} <span className="text-char/60">× {num(o.qty)} · {money(o.unitPrice)} {l(o.unit)}{o.discountPct ? ` · ${t('Discount', 'ছাড়')} ${num(o.discountPct)}%` : ''}</span>{o.preorder && <span className="ml-2 text-terra">{t('Pre-order', 'প্রি-অর্ডার')}</span>}</span>
          <span className="font-medium">{money(o.total)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-forest/10 pt-2 text-base font-semibold text-forest"><span>{t('Total', 'মোট')}</span><span>{money(o.total)}</span></div>
        {o.status === 'Cancelled' && o.payment === 'Wallet' && o.refunded && <p className="mt-2 text-xs text-char/60">{t('Refunded to wallet', 'ওয়ালেটে ফেরত দেওয়া হয়েছে')}</p>}
      </div>
      <button onClick={copy} className="btn btn-ghost mt-4 w-full"><Copy size={16} />{t('Copy invoice', 'ইনভয়েস কপি করুন')}</button>
    </div>
  )
}
