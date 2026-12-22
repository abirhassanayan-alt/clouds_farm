import type { L } from '../lib/lang'
import type { ImageKey } from '../data/farmMedia'
export type { L }
export type Availability = 'available' | 'preorder' | 'soldout'
export type Product = {
  id: string; category: 'fruit' | 'tour'
  name: L; desc: L; unit: L; price: number
  stock: number | null // null = unlimited
  availability: Availability
  season: L; note?: L; imageKey: ImageKey; image?: string; discount?: number
}
export type Customer = {
  id: string; name: string; phone: string; email: string; address: string
  salt: string; hash: string; balance: number; blocked: boolean; createdAt: string; discount?: number
}
export type Txn = { id: string; customerId: string; type: 'credit' | 'debit'; amount: number; note: L; date: string }
export type TopUpMethod = 'bKash' | 'Nagad' | 'Cash'
export type TopUp = { id: string; customerId: string; method: TopUpMethod; refId: string; amount: number; status: 'Pending' | 'Approved' | 'Rejected'; date: string }
export type OrderStatus = 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled'
export type Order = {
  id: string // invoice number, e.g. CF-2026-0001
  kind: 'order' | 'booking'
  customerId: string; customerName: string; phone: string
  productId: string; productName: L; unit: L; unitPrice: number
  qty: number; total: number
  payment: 'Wallet' | 'Cash'; status: OrderStatus
  address: string; visitDate?: string
  preorder: boolean; refunded: boolean; date: string; discountPct?: number; usedCustDiscount?: number; couponId?: string; discountSource?: 'coupon' | 'customer' | 'product'; discountWas?: number; notes?: { text: string; date: string; from?: 'customer' }[]
}
export type Colors = { cream: string; cream2: string; forest: string; forest2: string; terra: string; char: string }
export type Settings = { colors: Colors; images: Record<string, string>; gallery: string[] }
export type Review = { id: string; customerId: string; name: string; rating: number; text: string; status: 'Pending' | 'Approved' | 'Rejected'; date: string }
export type Coupon = { id: string; customerId: string; pct: number; reason: 'review' | 'moment' | 'social'; sourceId: string; code: string; used: boolean; orderId?: string; date: string }
export type Submission = { id: string; customerId: string; name: string; kind: 'moment' | 'social'; image: string; caption: string; status: 'Pending' | 'Approved' | 'Rejected'; date: string }
export type DB = { customers: Customer[]; products: Product[]; orders: Order[]; topups: TopUp[]; txns: Txn[]; reviews: Review[]; coupons: Coupon[]; submissions: Submission[]; seq: number; settings: Settings }
export type Res<T> = { ok: true; db: DB; data: T } | { ok: false; error: L }
