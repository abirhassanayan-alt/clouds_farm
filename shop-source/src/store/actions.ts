// Pure, side-effect-free state transitions. Every wallet movement happens here, once,
// guarded by explicit checks (balance, terminal status, refunded flag, unique reference IDs).
import { hashPassword, newSalt } from '../lib/hash'
import { normPhone, validEmail, validPhone } from '../lib/phone'
import { hexOk } from '../lib/theme'
import type { Colors, Customer, DB, L, Order, OrderStatus, Product, Coupon, Res, Review, Submission, TopUp, TopUpMethod, Txn } from './types'

const fail = (en: string, bn: string): Res<never> => ({ ok: false, error: { en, bn } })
const ok = <T,>(db: DB, data: T): Res<T> => ({ ok: true, db, data })
const uid = (p: string) => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3)
const nowIso = () => new Date().toISOString()
export const todayLocal = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())   // farm's own date, same on the server and every device
export const effAvail = (p: Product) => (p.availability === 'available' && p.stock !== null && p.stock <= 0 ? 'soldout' : p.availability)
export const discountFor = (p: { discount?: number }, c?: { discount?: number } | null) => Math.max(p.discount ?? 0, c?.discount ?? 0)
export const lineTotal = (price: number, qty: number, pct: number) => Math.round((price * qty * (100 - pct)) / 100)
const okImg = (s: string) => /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 900000
const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n)

const mapCustomer = (db: DB, id: string, f: (c: Customer) => Customer): DB => ({ ...db, customers: db.customers.map((c) => (c.id === id ? f(c) : c)) })
const addTxn = (db: DB, customerId: string, type: Txn['type'], amount: number, note: L): DB => ({
  ...db, txns: [{ id: uid('t'), customerId, type, amount, note, date: nowIso() }, ...db.txns],
})

function signup_(db: DB, a: { name: string; phone: string; password: string; address: string }): Res<string> {
  const name = a.name.trim(), phone = normPhone(a.phone)
  if (name.length < 2) return fail('Please enter your name.', 'আপনার নাম লিখুন।')
  if (!validPhone(phone)) return fail('Enter a valid Bangladeshi mobile number (01XXXXXXXXX).', 'সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।')
  if (a.password.length < 6) return fail('Password must be at least 6 characters.', 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।')
  if (db.customers.some((c) => c.phone === phone)) return fail('This number is already registered. Please log in.', 'এই নম্বর আগে থেকেই নিবন্ধিত। লগইন করুন।')
  const salt = newSalt()
  const c: Customer = { id: uid('c'), name, phone, email: '', address: a.address.trim(), salt, hash: hashPassword(salt, a.password), balance: 0, blocked: false, createdAt: nowIso() }
  return ok({ ...db, customers: [...db.customers, c] }, c.id)
}

function verifyLogin_(db: DB, phoneRaw: string, password: string): Res<string> {
  const phone = normPhone(phoneRaw)
  const c = db.customers.find((x) => x.phone === phone)
  if (!c || hashPassword(c.salt, password) !== c.hash) return fail('Wrong number or password.', 'নম্বর বা পাসওয়ার্ড সঠিক নয়।')
  return ok(db, c.id)
}

function updateProfile_(db: DB, id: string, a: { name: string; phone: string; email: string; address: string }): Res<null> {
  const name = a.name.trim(), phone = normPhone(a.phone), email = a.email.trim()
  if (!db.customers.some((c) => c.id === id)) return fail('Account not found.', 'অ্যাকাউন্ট পাওয়া যায়নি।')
  if (name.length < 2) return fail('Please enter your name.', 'আপনার নাম লিখুন।')
  if (!validPhone(phone)) return fail('Enter a valid mobile number.', 'সঠিক মোবাইল নম্বর দিন।')
  if (db.customers.some((c) => c.id !== id && c.phone === phone)) return fail('This number belongs to another account.', 'এই নম্বর অন্য অ্যাকাউন্টে আছে।')
  if (email && !validEmail(email)) return fail('Enter a valid email or leave it empty.', 'সঠিক ইমেইল দিন অথবা ফাঁকা রাখুন।')
  return ok(mapCustomer(db, id, (c) => ({ ...c, name, phone, email, address: a.address.trim() })), null)
}

function changePassword_(db: DB, id: string, oldPw: string, newPw: string): Res<null> {
  const c = db.customers.find((x) => x.id === id)
  if (!c) return fail('Account not found.', 'অ্যাকাউন্ট পাওয়া যায়নি।')
  if (hashPassword(c.salt, oldPw) !== c.hash) return fail('Current password is wrong.', 'বর্তমান পাসওয়ার্ড সঠিক নয়।')
  if (newPw.length < 6) return fail('New password must be at least 6 characters.', 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।')
  const salt = newSalt()
  return ok(mapCustomer(db, id, (x) => ({ ...x, salt, hash: hashPassword(salt, newPw) })), null)
}

function adminResetPassword_(db: DB, id: string, newPw: string): Res<null> {
  if (!db.customers.some((x) => x.id === id)) return fail('Account not found.', 'অ্যাকাউন্ট পাওয়া যায়নি।')
  if (newPw.length < 6 || newPw.length > 64) return fail('Password must be 6–64 characters.', 'পাসওয়ার্ড ৬–৬৪ অক্ষরের হতে হবে।')
  const salt = newSalt()
  return ok(mapCustomer(db, id, (x) => ({ ...x, salt, hash: hashPassword(salt, newPw) })), null)
}

function placeOrder_(db: DB, a: { customerId: string; productId: string; qty: number; payment: 'Wallet' | 'Cash'; address: string; visitDate?: string; couponId?: string }): Res<Order> {
  const cust = db.customers.find((c) => c.id === a.customerId)
  if (!cust) return fail('Please log in first.', 'আগে লগইন করুন।')
  if (cust.blocked) return fail('This account is blocked. Please contact the farm.', 'এই অ্যাকাউন্ট ব্লক করা আছে। ফার্মের সাথে যোগাযোগ করুন।')
  const p = db.products.find((x) => x.id === a.productId)
  if (!p) return fail('Product not found.', 'পণ্য পাওয়া যায়নি।')
  const avail = effAvail(p)
  if (avail === 'soldout') return fail('Sorry, this item is sold out.', 'দুঃখিত, এটি এখন স্টকে নেই।')
  const maxQty = p.category === 'tour' ? 50 : 500
  if (!isInt(a.qty) || a.qty < 1 || a.qty > maxQty) return fail(`Quantity must be between 1 and ${maxQty}.`, `পরিমাণ ১ থেকে ${maxQty} এর মধ্যে হতে হবে।`)
  if (avail === 'available' && p.stock !== null && a.qty > p.stock) return fail(`Only ${p.stock} left in stock.`, `স্টকে মাত্র ${p.stock}টি আছে।`)
  if (a.payment !== 'Wallet' && a.payment !== 'Cash') return fail('Choose a payment method.', 'পেমেন্ট পদ্ধতি বেছে নিন।')
  let address = a.address.trim(), visitDate: string | undefined
  if (p.category === 'fruit') {
    if (address.length < 8) return fail('Please enter a full delivery address.', 'পুরো ডেলিভারি ঠিকানা লিখুন।')
  } else {
    if (!a.visitDate || !/^\d{4}-\d{2}-\d{2}$/.test(a.visitDate)) return fail('Choose a visit date.', 'ভ্রমণের তারিখ বেছে নিন।')
    if (a.visitDate < todayLocal()) return fail('Visit date cannot be in the past.', 'ভ্রমণের তারিখ অতীত হতে পারে না।')
    visitDate = a.visitDate; address = ''
  }
  // Best single discount wins (they never stack). One coupon at most per order, and it is only used up if it actually gives the best price.
  const base = discountFor(p, cust)
  const cp = a.couponId ? (db.coupons ?? []).find((x) => x.id === a.couponId) : undefined
  if (a.couponId && (!cp || cp.customerId !== cust.id || cp.used)) return fail('This coupon cannot be used.', 'এই কুপন ব্যবহার করা যাবে না।')
  const useCoupon = !!cp && cp.pct > base
  const pct = useCoupon ? (cp as Coupon).pct : base
  const total = lineTotal(p.price, a.qty, pct)
  if (a.payment === 'Wallet' && cust.balance < total) return fail('Not enough wallet balance. Please top up or pay by cash.', 'ওয়ালেটে যথেষ্ট ব্যালেন্স নেই। টপ-আপ করুন অথবা ক্যাশে পরিশোধ করুন।')
  const seq = db.seq + 1
  const order: Order = {
    id: `CF-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`,
    kind: p.category === 'tour' ? 'booking' : 'order',
    customerId: cust.id, customerName: cust.name, phone: cust.phone,
    productId: p.id, productName: p.name, unit: p.unit, unitPrice: p.price, qty: a.qty, total, discountPct: pct,
    payment: a.payment, status: 'Pending', address, visitDate,
    preorder: avail === 'preorder', refunded: false, date: nowIso(),
  }
  // A customer discount is for ONE order only: it is used up here (and given back if the order is cancelled).
  const usedCust = !useCoupon && (cust.discount ?? 0) > 0 && pct === cust.discount ? pct : 0
  if (useCoupon) order.couponId = (cp as Coupon).id
  if (pct > 0) order.discountSource = useCoupon ? 'coupon' : usedCust ? 'customer' : 'product'
  if (usedCust) order.usedCustDiscount = usedCust
  let next: DB = { ...db, seq, orders: [order, ...db.orders] }
  if (usedCust) next = mapCustomer(next, cust.id, (c) => ({ ...c, discount: 0 }))
  if (useCoupon) next = { ...next, coupons: next.coupons.map((x) => (x.id === a.couponId ? { ...x, used: true, orderId: order.id } : x)) }
  if (avail === 'available' && p.stock !== null) next = { ...next, products: next.products.map((x) => (x.id === p.id ? { ...x, stock: (x.stock as number) - a.qty } : x)) }
  if (a.payment === 'Wallet') {
    next = mapCustomer(next, cust.id, (c) => ({ ...c, balance: c.balance - total }))
    next = addTxn(next, cust.id, 'debit', total, { en: `Payment for ${order.id}`, bn: `${order.id} এর পেমেন্ট` })
  }
  return ok(next, order)
}

function setOrderStatus_(db: DB, orderId: string, status: OrderStatus, actor: { admin: true } | { customerId: string }): Res<Order> {
  const o = db.orders.find((x) => x.id === orderId)
  if (!o) return fail('Order not found.', 'অর্ডার পাওয়া যায়নি।')
  if ('customerId' in actor && (o.customerId !== actor.customerId || status !== 'Cancelled' || o.status !== 'Pending'))
    return fail('You can only cancel your own pending orders.', 'আপনি শুধু নিজের পেন্ডিং অর্ডার বাতিল করতে পারবেন।')
  if (o.status === 'Cancelled' || o.status === 'Delivered') return fail('This order is closed and cannot be changed.', 'এই অর্ডার চূড়ান্ত, পরিবর্তন করা যাবে না।')
  if (o.status === status) return fail('Status is already set.', 'স্ট্যাটাস আগে থেকেই এটি।')
  if (!['Confirmed', 'Delivered', 'Cancelled'].includes(status)) return fail('Invalid status.', 'অবৈধ স্ট্যাটাস।')
  let next: DB = { ...db, orders: db.orders.map((x) => (x.id === orderId ? { ...x, status } : x)) }
  if (status === 'Cancelled') {
    if (o.payment === 'Wallet' && !o.refunded) {
      next = { ...next, orders: next.orders.map((x) => (x.id === orderId ? { ...x, refunded: true } : x)) }
      next = mapCustomer(next, o.customerId, (c) => ({ ...c, balance: c.balance + o.total }))
      next = addTxn(next, o.customerId, 'credit', o.total, { en: `Refund for cancelled ${o.id}`, bn: `বাতিল ${o.id} এর ফেরত` })
    }
    if (o.couponId) next = { ...next, coupons: next.coupons.map((x) => (x.id === o.couponId ? { ...x, used: false, orderId: undefined } : x)) }
    if (o.usedCustDiscount) next = mapCustomer(next, o.customerId, (c) => ((c.discount ?? 0) === 0 ? { ...c, discount: o.usedCustDiscount } : c))
    if (!o.preorder) next = { ...next, products: next.products.map((p) => (p.id === o.productId && p.stock !== null ? { ...p, stock: p.stock + o.qty } : p)) }
  }
  return ok(next, next.orders.find((x) => x.id === orderId) as Order)
}

function requestTopUp_(db: DB, a: { customerId: string; method: TopUpMethod; refId: string; amount: number }): Res<TopUp> {
  const c = db.customers.find((x) => x.id === a.customerId)
  if (!c) return fail('Please log in first.', 'আগে লগইন করুন।')
  if (c.blocked) return fail('This account is blocked.', 'এই অ্যাকাউন্ট ব্লক করা আছে।')
  if (!['bKash', 'Nagad', 'Cash'].includes(a.method)) return fail('Choose a payment method.', 'পেমেন্ট পদ্ধতি বেছে নিন।')
  if (!isInt(a.amount) || a.amount < 10 || a.amount > 100000) return fail('Amount must be between ৳10 and ৳100,000.', 'পরিমাণ ৳১০ থেকে ৳১,০০,০০০ এর মধ্যে হতে হবে।')
  const refId = a.refId.trim()
  if (!/^[A-Za-z0-9]{4,24}$/.test(refId)) return fail('Reference / transaction ID: 4–24 letters or digits.', 'রেফারেন্স / ট্রানজেকশন আইডি: ৪–২৪টি অক্ষর বা সংখ্যা।')
  if (db.topups.some((t) => t.refId.toLowerCase() === refId.toLowerCase())) return fail('This reference ID was already submitted.', 'এই রেফারেন্স আইডি আগেই জমা দেওয়া হয়েছে।')
  if (db.topups.filter((t) => t.customerId === c.id && t.status === 'Pending').length >= 5) return fail('You have too many pending requests. Please wait for approval.', 'অনেকগুলো অনুরোধ পেন্ডিং আছে। অনুমোদনের অপেক্ষা করুন।')
  const t: TopUp = { id: uid('tp'), customerId: c.id, method: a.method, refId, amount: a.amount, status: 'Pending', date: nowIso() }
  return ok({ ...db, topups: [t, ...db.topups] }, t)
}

function resolveTopUp_(db: DB, id: string, approve: boolean): Res<TopUp> {
  const t = db.topups.find((x) => x.id === id)
  if (!t) return fail('Request not found.', 'অনুরোধ পাওয়া যায়নি।')
  if (t.status !== 'Pending') return fail('This request was already handled.', 'এই অনুরোধ আগেই নিষ্পত্তি হয়েছে।')
  if (!db.customers.some((c) => c.id === t.customerId)) return fail('Customer not found.', 'গ্রাহক পাওয়া যায়নি।')
  let next: DB = { ...db, topups: db.topups.map((x) => (x.id === id ? { ...x, status: approve ? 'Approved' : 'Rejected' } : x)) }
  if (approve) {
    next = mapCustomer(next, t.customerId, (c) => ({ ...c, balance: c.balance + t.amount }))
    next = addTxn(next, t.customerId, 'credit', t.amount, { en: `Top-up via ${t.method} (${t.refId})`, bn: `${t.method} টপ-আপ (${t.refId})` })
  }
  return ok(next, next.topups.find((x) => x.id === id) as TopUp)
}

function adminAdjust_(db: DB, customerId: string, mode: 'add' | 'deduct', amount: number, reason: string): Res<null> {
  const c = db.customers.find((x) => x.id === customerId)
  if (!c) return fail('Customer not found.', 'গ্রাহক পাওয়া যায়নি।')
  if (!isInt(amount) || amount < 1 || amount > 1000000) return fail('Enter a whole amount of at least ৳1.', 'কমপক্ষে ৳১ এর পূর্ণ সংখ্যা দিন।')
  const r = reason.trim()
  if (r.length < 3) return fail('A reason is required.', 'কারণ লিখতে হবে।')
  if (mode === 'deduct' && amount > c.balance) return fail('Cannot deduct more than the current balance.', 'বর্তমান ব্যালেন্সের বেশি কাটা যাবে না।')
  const delta = mode === 'add' ? amount : -amount
  let next = mapCustomer(db, customerId, (x) => ({ ...x, balance: x.balance + delta }))
  next = addTxn(next, customerId, mode === 'add' ? 'credit' : 'debit', amount, { en: `Admin ${mode === 'add' ? 'credit' : 'debit'}: ${r}`, bn: `অ্যাডমিন ${mode === 'add' ? 'জমা' : 'কর্তন'}: ${r}` })
  return ok(next, null)
}

function setBlocked_(db: DB, id: string, blocked: boolean): Res<null> {
  if (!db.customers.some((c) => c.id === id)) return fail('Customer not found.', 'গ্রাহক পাওয়া যায়নি।')
  return ok(mapCustomer(db, id, (c) => ({ ...c, blocked })), null)
}

function upsertProduct_(db: DB, p: Product): Res<null> {
  if (!p.name.en.trim() || !p.name.bn.trim()) return fail('Enter the name in both languages.', 'দুই ভাষাতেই নাম লিখুন।')
  if (!p.desc.en.trim() || !p.desc.bn.trim()) return fail('Enter the description in both languages.', 'দুই ভাষাতেই বিবরণ লিখুন।')
  if (!p.unit.en.trim() || !p.unit.bn.trim()) return fail('Enter the unit in both languages.', 'দুই ভাষাতেই একক লিখুন।')
  if (!isInt(p.price) || p.price < 1 || p.price > 1000000) return fail('Price must be a whole number of at least ৳1.', 'দাম কমপক্ষে ৳১ এর পূর্ণ সংখ্যা হতে হবে।')
  if (p.stock !== null && (!isInt(p.stock) || p.stock < 0)) return fail('Stock must be 0 or more (or empty for unlimited).', 'স্টক ০ বা তার বেশি হতে হবে (অসীমের জন্য ফাঁকা)।')
  if (p.image && !okImg(p.image)) return fail('That photo is not valid. Please upload it again.', 'ছবিটি সঠিক নয়। আবার আপলোড করুন।')
  if (p.discount !== undefined && (!isInt(p.discount) || p.discount < 0 || p.discount > 90)) return fail('Discount must be 0–90%.', 'ছাড় ০–৯০% এর মধ্যে হতে হবে।')
  const exists = db.products.some((x) => x.id === p.id)
  return ok({ ...db, products: exists ? db.products.map((x) => (x.id === p.id ? p : x)) : [...db.products, p] }, null)
}

function deleteProduct_(db: DB, id: string): Res<null> {
  if (!db.products.some((x) => x.id === id)) return fail('Product not found.', 'পণ্য পাওয়া যায়নি।')
  return ok({ ...db, products: db.products.filter((x) => x.id !== id) }, null)
}

function setCustomerDiscount_(db: DB, id: string, pct: number): Res<null> {
  if (!db.customers.some((c) => c.id === id)) return fail('Customer not found.', 'গ্রাহক পাওয়া যায়নি।')
  if (!isInt(pct) || pct < 0 || pct > 90) return fail('Discount must be 0–90%.', 'ছাড় ০–৯০% এর মধ্যে হতে হবে।')
  return ok(mapCustomer(db, id, (c) => ({ ...c, discount: pct })), null)
}

function setColors_(db: DB, colors: Colors): Res<null> {
  if (!(Object.values(colors) as string[]).every(hexOk)) return fail('Enter every colour as a hex code like #16261D.', 'প্রতিটি রং #16261D এর মতো হেক্স কোডে দিন।')
  return ok({ ...db, settings: { ...db.settings, colors } }, null)
}
function setSiteImage_(db: DB, key: string, src: string | null): Res<null> {
  const images = { ...db.settings.images }
  if (src === null) delete images[key]
  else { if (!okImg(src)) return fail('That photo is not valid.', 'ছবিটি সঠিক নয়।'); images[key] = src }
  return ok({ ...db, settings: { ...db.settings, images } }, null)
}
function addGalleryImage_(db: DB, src: string): Res<null> {
  if (!okImg(src)) return fail('That photo is not valid.', 'ছবিটি সঠিক নয়।')
  if (db.settings.gallery.length >= 12) return fail('The gallery can hold up to 12 extra photos.', 'গ্যালারিতে সর্বোচ্চ ১২টি অতিরিক্ত ছবি রাখা যায়।')
  return ok({ ...db, settings: { ...db.settings, gallery: [...db.settings.gallery, src] } }, null)
}
function removeGalleryImage_(db: DB, index: number): Res<null> {
  return ok({ ...db, settings: { ...db.settings, gallery: db.settings.gallery.filter((_, i) => i !== index) } }, null)
}

// ---- Reviews: customers write, the admin approves before anything becomes public ----
function submitReview_(db: DB, a: { customerId: string; rating: number; text: string }): Res<Review> {
  const c = db.customers.find((x) => x.id === a.customerId)
  if (!c) return fail('Please log in to write a review.', 'রিভিউ লিখতে লগইন করুন।')
  if (c.blocked) return fail('Your account is blocked.', 'আপনার অ্যাকাউন্ট ব্লক করা আছে।')
  const text = a.text.trim().replace(/\s+/g, ' ')
  if (!isInt(a.rating) || a.rating < 1 || a.rating > 5) return fail('Choose a rating from 1 to 5.', '১ থেকে ৫ রেটিং দিন।')
  if (text.length < 5) return fail('Please write a few words.', 'কয়েকটি শব্দ লিখুন।')
  if (text.length > 500) return fail('Please keep it under 500 characters.', '৫০০ অক্ষরের মধ্যে লিখুন।')
  const mine = (db.reviews ?? []).filter((r) => r.customerId === c.id)
  if (mine.filter((r) => r.status === 'Pending').length >= 2) return fail('You already have reviews waiting for approval.', 'আপনার রিভিউ অনুমোদনের অপেক্ষায় আছে।')
  if (mine.length >= 10) return fail('Review limit reached.', 'রিভিউয়ের সীমা শেষ।')
  const r: Review = { id: uid('r'), customerId: c.id, name: c.name, rating: a.rating, text, status: 'Pending', date: nowIso() }
  return ok({ ...db, reviews: [r, ...(db.reviews ?? [])] }, r)
}

function resolveReview_(db: DB, id: string, approve: boolean): Res<null> {
  const r = (db.reviews ?? []).find((x) => x.id === id)
  if (!r) return fail('Review not found.', 'রিভিউ পাওয়া যায়নি।')
  const next = { ...db, reviews: db.reviews.map((x) => (x.id === id ? { ...x, status: approve ? 'Approved' as const : 'Rejected' as const } : x)) }
  return ok(approve ? grantCoupon(next, r.customerId, 'review', r.id) : next, null)
}

function deleteReview_(db: DB, id: string): Res<null> {
  return ok({ ...db, reviews: (db.reviews ?? []).filter((x) => x.id !== id) }, null)
}

// ---- Coupons: earned when the admin approves a review, a farm photo or a social-media post ----
// Each coupon is 5% off ONE order. A farm-photo coupon is 2% if the customer already earned a 5% one.
function grantCoupon(db: DB, customerId: string, reason: Coupon['reason'], sourceId: string): DB {
  if ((db.coupons ?? []).some((c) => c.sourceId === sourceId)) return db   // never pay twice for the same item
  const had5 = (db.coupons ?? []).some((c) => c.customerId === customerId && c.pct === 5)
  const pct = reason === 'moment' && had5 ? 2 : 5
  const code = 'CF' + Math.random().toString(36).slice(2, 6).toUpperCase() + String(pct)
  const c: Coupon = { id: uid('cp'), customerId, pct, reason, sourceId, code, used: false, date: nowIso() }
  return { ...db, coupons: [c, ...(db.coupons ?? [])] }
}

function submitProof_(db: DB, a: { customerId: string; kind: 'moment' | 'social'; image: string; caption: string }): Res<Submission> {
  const c = db.customers.find((x) => x.id === a.customerId)
  if (!c) return fail('Please log in first.', 'আগে লগইন করুন।')
  if (c.blocked) return fail('Your account is blocked.', 'আপনার অ্যাকাউন্ট ব্লক করা আছে।')
  if (a.kind !== 'moment' && a.kind !== 'social') return fail('Invalid type.', 'অবৈধ ধরন।')
  if (!okImg(a.image)) return fail('Please choose a photo.', 'একটি ছবি বেছে নিন।')
  const caption = a.caption.trim().replace(/\s+/g, ' ')
  if (caption.length > 200) return fail('Keep the note under 200 characters.', 'নোট ২০০ অক্ষরের মধ্যে লিখুন।')
  const mine = (db.submissions ?? []).filter((s) => s.customerId === c.id && s.kind === a.kind)
  if (mine.filter((s) => s.status === 'Pending').length >= 3) return fail('You already have items waiting for approval.', 'আপনার কিছু অনুমোদনের অপেক্ষায় আছে।')
  if (mine.length >= 20) return fail('Limit reached.', 'সীমা শেষ।')
  const s: Submission = { id: uid('sb'), customerId: c.id, name: c.name, kind: a.kind, image: a.image, caption, status: 'Pending', date: nowIso() }
  return ok({ ...db, submissions: [s, ...(db.submissions ?? [])] }, s)
}

function resolveSubmission_(db: DB, id: string, approve: boolean): Res<null> {
  const s = (db.submissions ?? []).find((x) => x.id === id)
  if (!s) return fail('Not found.', 'পাওয়া যায়নি।')
  const next = { ...db, submissions: db.submissions.map((x) => (x.id === id ? { ...x, status: approve ? 'Approved' as const : 'Rejected' as const } : x)) }
  return ok(approve ? grantCoupon(next, s.customerId, s.kind, s.id) : next, null)
}

function deleteSubmission_(db: DB, id: string): Res<null> {
  return ok({ ...db, submissions: (db.submissions ?? []).filter((x) => x.id !== id) }, null)
}

// ---- Order updates from the farm, and cancelling a discount on an order ----
function addOrderNote_(db: DB, orderId: string, text: string): Res<null> {
  const o = db.orders.find((x) => x.id === orderId)
  if (!o) return fail('Order not found.', 'অর্ডার পাওয়া যায়নি।')
  const tx = text.trim().replace(/\s+/g, ' ')
  if (tx.length < 2) return fail('Write a short message.', 'একটি ছোট বার্তা লিখুন।')
  if (tx.length > 300) return fail('Keep it under 300 characters.', '৩০০ অক্ষরের মধ্যে লিখুন।')
  const notes = [...(o.notes ?? []), { text: tx, date: nowIso() }]
  return ok({ ...db, orders: db.orders.map((x) => (x.id === orderId ? { ...x, notes } : x)) }, null)
}

function removeOrderDiscount_(db: DB, orderId: string): Res<null> {
  const o = db.orders.find((x) => x.id === orderId)
  if (!o) return fail('Order not found.', 'অর্ডার পাওয়া যায়নি।')
  if (!o.discountPct) return fail('This order has no discount.', 'এই অর্ডারে কোনো ছাড় নেই।')
  if (o.status !== 'Pending' && o.status !== 'Confirmed') return fail('Only pending or confirmed orders can be changed.', 'শুধু পেন্ডিং বা কনফার্মড অর্ডার বদলানো যায়।')
  const full = lineTotal(o.unitPrice, o.qty, 0)
  const diff = full - o.total
  let next: DB = db
  if (o.payment === 'Wallet' && !o.refunded && diff > 0) {
    const c = db.customers.find((x) => x.id === o.customerId)
    if (!c || c.balance < diff) return fail(`The customer's wallet is short by ${money0(diff - (c?.balance ?? 0))}. Ask them to top up, or keep the discount.`, `গ্রাহকের ওয়ালেটে ${money0(diff - (c?.balance ?? 0))} কম আছে। টপ-আপ করতে বলুন, অথবা ছাড় রাখুন।`)
    next = mapCustomer(next, o.customerId, (x) => ({ ...x, balance: x.balance - diff }))
    next = addTxn(next, o.customerId, 'debit', diff, { en: `Discount removed on ${o.id}`, bn: `${o.id} এর ছাড় বাতিল` })
  }
  const note = { text: `The ${o.discountPct}% discount on this order was removed. New total: ${money0(full)}.`, date: nowIso() }
  next = { ...next, orders: next.orders.map((x) => (x.id === orderId ? { ...x, total: full, discountWas: o.discountPct, discountPct: 0, discountSource: undefined, notes: [...(x.notes ?? []), note] } : x)) }
  return ok(next, null)
}
const money0 = (n: number) => '৳' + n

function addCustomerReply_(db: DB, orderId: string, customerId: string, text: string): Res<null> {
  const o = db.orders.find((x) => x.id === orderId)
  if (!o || o.customerId !== customerId) return fail('Order not found.', 'অর্ডার পাওয়া যায়নি।')
  const c = db.customers.find((x) => x.id === customerId)
  if (!c || c.blocked) return fail('Your account is blocked.', 'আপনার অ্যাকাউন্ট ব্লক করা আছে।')
  const tx = text.trim().replace(/\s+/g, ' ')
  if (tx.length < 2) return fail('Write a short message.', 'একটি ছোট বার্তা লিখুন।')
  if (tx.length > 300) return fail('Keep it under 300 characters.', '৩০০ অক্ষরের মধ্যে লিখুন।')
  const notes = o.notes ?? []
  if (notes.filter((n) => n.from === 'customer').length >= 15) return fail('Message limit reached for this order. Please call the farm.', 'এই অর্ডারের বার্তার সীমা শেষ। ফার্মে ফোন করুন।')
  return ok({ ...db, orders: db.orders.map((x) => (x.id === orderId ? { ...x, notes: [...notes, { text: tx, date: nowIso(), from: 'customer' as const }] } : x)) }, null)
}

// --- Call recording -------------------------------------------------------------------------
// In shared-database mode the same action runs twice: instantly in the browser (so the screen reacts
// at once) and again on the server, which is the one that counts. Recording the call name and
// arguments lets the browser tell the server exactly what was asked.
let depth = 0
let last: { name: string; args: unknown[] } | null = null
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rec<F extends (db: DB, ...a: any[]) => any>(name: string, f: F): F {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((db: DB, ...a: any[]) => { if (depth === 0) last = { name, args: a }; depth++; try { return f(db, ...a) } finally { depth-- } }) as F
}
export const takeCall = () => { const c = last; last = null; return c }
export const signup = rec('signup', signup_)
export const verifyLogin = rec('verifyLogin', verifyLogin_)
export const updateProfile = rec('updateProfile', updateProfile_)
export const changePassword = rec('changePassword', changePassword_)
export const adminResetPassword = rec('adminResetPassword', adminResetPassword_)
export const placeOrder = rec('placeOrder', placeOrder_)
export const setOrderStatus = rec('setOrderStatus', setOrderStatus_)
export const requestTopUp = rec('requestTopUp', requestTopUp_)
export const resolveTopUp = rec('resolveTopUp', resolveTopUp_)
export const adminAdjust = rec('adminAdjust', adminAdjust_)
export const setBlocked = rec('setBlocked', setBlocked_)
export const upsertProduct = rec('upsertProduct', upsertProduct_)
export const deleteProduct = rec('deleteProduct', deleteProduct_)
export const setCustomerDiscount = rec('setCustomerDiscount', setCustomerDiscount_)
export const setColors = rec('setColors', setColors_)
export const setSiteImage = rec('setSiteImage', setSiteImage_)
export const addGalleryImage = rec('addGalleryImage', addGalleryImage_)
export const removeGalleryImage = rec('removeGalleryImage', removeGalleryImage_)
export const submitReview = rec('submitReview', submitReview_)
export const resolveReview = rec('resolveReview', resolveReview_)
export const deleteReview = rec('deleteReview', deleteReview_)
export const submitProof = rec('submitProof', submitProof_)
export const resolveSubmission = rec('resolveSubmission', resolveSubmission_)
export const deleteSubmission = rec('deleteSubmission', deleteSubmission_)
export const addOrderNote = rec('addOrderNote', addOrderNote_)
export const removeOrderDiscount = rec('removeOrderDiscount', removeOrderDiscount_)
export const addCustomerReply = rec('addCustomerReply', addCustomerReply_)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ACTIONS: Record<string, (db: DB, ...a: any[]) => Res<unknown>> = { signup, verifyLogin, updateProfile, changePassword, adminResetPassword, placeOrder, setOrderStatus, requestTopUp, resolveTopUp, adminAdjust, setBlocked, upsertProduct, deleteProduct, setCustomerDiscount, setColors, setSiteImage, addGalleryImage, removeGalleryImage, submitReview, resolveReview, deleteReview, submitProof, resolveSubmission, deleteSubmission, addOrderNote, removeOrderDiscount, addCustomerReply }
