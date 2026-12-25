// src/lib/hash.ts
var K = new Uint32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var ror = (x, n) => x >>> n | x << 32 - n;
function sha256(msg) {
  const bytes = new TextEncoder().encode(msg);
  const l = bytes.length;
  const bitLen = l * 8;
  const padded = new Uint8Array(l + 9 + 63 >> 6 << 6);
  padded.set(bytes);
  padded[l] = 128;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
  dv.setUint32(padded.length - 4, bitLen >>> 0);
  let h0 = 1779033703, h1 = 3144134277, h2 = 1013904242, h3 = 2773480762;
  let h4 = 1359893119, h5 = 2600822924, h6 = 528734635, h7 = 1541459225;
  const w = new Uint32Array(64);
  for (let o = 0; o < padded.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a2 = w[i - 15], b2 = w[i - 2];
      const s0 = ror(a2, 7) ^ ror(a2, 18) ^ a2 >>> 3;
      const s1 = ror(b2, 17) ^ ror(b2, 19) ^ b2 >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ror(e, 6) ^ ror(e, 11) ^ ror(e, 25);
      const ch = e & f ^ ~e & g;
      const t1 = h + S1 + ch + K[i] + w[i] >>> 0;
      const S0 = ror(a, 2) ^ ror(a, 13) ^ ror(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = S0 + maj >>> 0;
      h = g;
      g = f;
      f = e;
      e = d + t1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 >>> 0;
    }
    h0 = h0 + a >>> 0;
    h1 = h1 + b >>> 0;
    h2 = h2 + c >>> 0;
    h3 = h3 + d >>> 0;
    h4 = h4 + e >>> 0;
    h5 = h5 + f >>> 0;
    h6 = h6 + g >>> 0;
    h7 = h7 + h >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, "0")).join("");
}
var hashPassword = (salt, pw) => sha256(salt + pw);
var newSalt = () => "cf-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

// src/lib/phone.ts
var BN = "\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF";
function normPhone(raw) {
  let s = raw.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/[\s\-()]/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("880")) s = "0" + s.slice(3);
  return s;
}
var validPhone = (p) => /^01[3-9]\d{8}$/.test(p);
var validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// src/lib/theme.ts
var defaultColors = { cream: "#F5F2EB", cream2: "#ECE6D8", forest: "#16261D", forest2: "#22382B", terra: "#B4452C", char: "#23211E" };
var hexOk = (h) => /^#[0-9a-fA-F]{6}$/.test(h);
var colorTemplates = [
  { id: "forest", name: { en: "Classic Forest", bn: "\u0995\u09CD\u09B2\u09BE\u09B8\u09BF\u0995 \u09AB\u09B0\u09C7\u09B8\u09CD\u099F" }, colors: { ...defaultColors } },
  { id: "mango", name: { en: "Mango Sun", bn: "\u0986\u09AE\u09C7\u09B0 \u09B0\u09CB\u09A6" }, colors: { cream: "#FFF8E7", cream2: "#FBEBC4", forest: "#3D2B0F", forest2: "#5A4220", terra: "#D9822B", char: "#2B2216" } },
  { id: "litchi", name: { en: "Litchi Blush", bn: "\u09B2\u09BF\u099A\u09C1\u09B0 \u0997\u09CB\u09B2\u09BE\u09AA\u09BF" }, colors: { cream: "#FFF3F1", cream2: "#FBE1DC", forest: "#4A1626", forest2: "#692238", terra: "#C2334D", char: "#2A1A1E" } },
  { id: "papaya", name: { en: "Papaya Orange", bn: "\u09AA\u09C7\u0981\u09AA\u09C7\u09B0 \u0995\u09AE\u09B2\u09BE" }, colors: { cream: "#FFF6EA", cream2: "#FFE6C7", forest: "#2F4A1E", forest2: "#44662C", terra: "#E4572E", char: "#2A261F" } },
  { id: "sky", name: { en: "Morning Sky", bn: "\u09AD\u09CB\u09B0\u09C7\u09B0 \u0986\u0995\u09BE\u09B6" }, colors: { cream: "#F1F6F9", cream2: "#DDE9F0", forest: "#12303F", forest2: "#1D4A60", terra: "#D1603D", char: "#1B2A33" } },
  { id: "earth", name: { en: "Warm Earth", bn: "\u09AE\u09BE\u099F\u09BF\u09B0 \u09B0\u0982" }, colors: { cream: "#F6EFE6", cream2: "#EADCC9", forest: "#3A2A22", forest2: "#56413A", terra: "#A8432A", char: "#2A211C" } }
];

// src/store/actions.ts
var fail = (en, bn) => ({ ok: false, error: { en, bn } });
var ok = (db, data) => ({ ok: true, db, data });
var uid = (p) => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
var nowIso = () => (/* @__PURE__ */ new Date()).toISOString();
var todayLocal = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(/* @__PURE__ */ new Date());
var effAvail = (p) => p.availability === "available" && p.stock !== null && p.stock <= 0 ? "soldout" : p.availability;
var discountFor = (p, c) => Math.max(p.discount ?? 0, c?.discount ?? 0);
var lineTotal = (price, qty, pct) => Math.round(price * qty * (100 - pct) / 100);
var okImg = (s) => /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 9e5;
var isInt = (n) => typeof n === "number" && Number.isInteger(n);
var mapCustomer = (db, id, f) => ({ ...db, customers: db.customers.map((c) => c.id === id ? f(c) : c) });
var addTxn = (db, customerId, type, amount, note) => ({
  ...db,
  txns: [{ id: uid("t"), customerId, type, amount, note, date: nowIso() }, ...db.txns]
});
function signup_(db, a) {
  const name = a.name.trim(), phone = normPhone(a.phone);
  if (name.length < 2) return fail("Please enter your name.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u09A8\u09BE\u09AE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (!validPhone(phone)) return fail("Enter a valid Bangladeshi mobile number (01XXXXXXXXX).", "\u09B8\u09A0\u09BF\u0995 \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8 (01XXXXXXXXX)\u0964");
  if (a.password.length < 6) return fail("Password must be at least 6 characters.", "\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09EC \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  if (db.customers.some((c2) => c2.phone === phone)) return fail("This number is already registered. Please log in.", "\u098F\u0987 \u09A8\u09AE\u09CD\u09AC\u09B0 \u0986\u0997\u09C7 \u09A5\u09C7\u0995\u09C7\u0987 \u09A8\u09BF\u09AC\u09A8\u09CD\u09A7\u09BF\u09A4\u0964 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  const salt = newSalt();
  const c = { id: uid("c"), name, phone, email: "", address: a.address.trim(), salt, hash: hashPassword(salt, a.password), balance: 0, blocked: false, createdAt: nowIso() };
  return ok({ ...db, customers: [...db.customers, c] }, c.id);
}
function verifyLogin_(db, phoneRaw, password) {
  const phone = normPhone(phoneRaw);
  const c = db.customers.find((x) => x.phone === phone);
  if (!c || hashPassword(c.salt, password) !== c.hash) return fail("Wrong number or password.", "\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AC\u09BE \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
  return ok(db, c.id);
}
function updateProfile_(db, id, a) {
  const name = a.name.trim(), phone = normPhone(a.phone), email = a.email.trim();
  if (!db.customers.some((c) => c.id === id)) return fail("Account not found.", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (name.length < 2) return fail("Please enter your name.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u09A8\u09BE\u09AE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (!validPhone(phone)) return fail("Enter a valid mobile number.", "\u09B8\u09A0\u09BF\u0995 \u09AE\u09CB\u09AC\u09BE\u0987\u09B2 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09A8\u0964");
  if (db.customers.some((c) => c.id !== id && c.phone === phone)) return fail("This number belongs to another account.", "\u098F\u0987 \u09A8\u09AE\u09CD\u09AC\u09B0 \u0985\u09A8\u09CD\u09AF \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u09C7 \u0986\u099B\u09C7\u0964");
  if (email && !validEmail(email)) return fail("Enter a valid email or leave it empty.", "\u09B8\u09A0\u09BF\u0995 \u0987\u09AE\u09C7\u0987\u09B2 \u09A6\u09BF\u09A8 \u0985\u09A5\u09AC\u09BE \u09AB\u09BE\u0981\u0995\u09BE \u09B0\u09BE\u0996\u09C1\u09A8\u0964");
  return ok(mapCustomer(db, id, (c) => ({ ...c, name, phone, email, address: a.address.trim() })), null);
}
function changePassword_(db, id, oldPw, newPw) {
  const c = db.customers.find((x) => x.id === id);
  if (!c) return fail("Account not found.", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (hashPassword(c.salt, oldPw) !== c.hash) return fail("Current password is wrong.", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
  if (newPw.length < 6) return fail("New password must be at least 6 characters.", "\u09A8\u09A4\u09C1\u09A8 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09EC \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  const salt = newSalt();
  return ok(mapCustomer(db, id, (x) => ({ ...x, salt, hash: hashPassword(salt, newPw) })), null);
}
function adminResetPassword_(db, id, newPw) {
  if (!db.customers.some((x) => x.id === id)) return fail("Account not found.", "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (newPw.length < 6 || newPw.length > 64) return fail("Password must be 6\u201364 characters.", "\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09EC\u2013\u09EC\u09EA \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  const salt = newSalt();
  return ok(mapCustomer(db, id, (x) => ({ ...x, salt, hash: hashPassword(salt, newPw) })), null);
}
function placeOrder_(db, a) {
  const cust = db.customers.find((c) => c.id === a.customerId);
  if (!cust) return fail("Please log in first.", "\u0986\u0997\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  if (cust.blocked) return fail("This account is blocked. Please contact the farm.", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964 \u09AB\u09BE\u09B0\u09CD\u09AE\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964");
  const p = db.products.find((x) => x.id === a.productId);
  if (!p) return fail("Product not found.", "\u09AA\u09A3\u09CD\u09AF \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  const avail = effAvail(p);
  if (avail === "soldout") return fail("Sorry, this item is sold out.", "\u09A6\u09C1\u0983\u0996\u09BF\u09A4, \u098F\u099F\u09BF \u098F\u0996\u09A8 \u09B8\u09CD\u099F\u0995\u09C7 \u09A8\u09C7\u0987\u0964");
  const maxQty = p.category === "tour" ? 50 : 500;
  if (!isInt(a.qty) || a.qty < 1 || a.qty > maxQty) return fail(`Quantity must be between 1 and ${maxQty}.`, `\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3 \u09E7 \u09A5\u09C7\u0995\u09C7 ${maxQty} \u098F\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964`);
  if (avail === "available" && p.stock !== null && a.qty > p.stock) return fail(`Only ${p.stock} left in stock.`, `\u09B8\u09CD\u099F\u0995\u09C7 \u09AE\u09BE\u09A4\u09CD\u09B0 ${p.stock}\u099F\u09BF \u0986\u099B\u09C7\u0964`);
  if (a.payment !== "Wallet" && a.payment !== "Cash") return fail("Choose a payment method.", "\u09AA\u09C7\u09AE\u09C7\u09A8\u09CD\u099F \u09AA\u09A6\u09CD\u09A7\u09A4\u09BF \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
  let address = a.address.trim(), visitDate;
  if (p.category === "fruit") {
    if (address.length < 8) return fail("Please enter a full delivery address.", "\u09AA\u09C1\u09B0\u09CB \u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF \u09A0\u09BF\u0995\u09BE\u09A8\u09BE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  } else {
    if (!a.visitDate || !/^\d{4}-\d{2}-\d{2}$/.test(a.visitDate)) return fail("Choose a visit date.", "\u09AD\u09CD\u09B0\u09AE\u09A3\u09C7\u09B0 \u09A4\u09BE\u09B0\u09BF\u0996 \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
    if (a.visitDate < todayLocal()) return fail("Visit date cannot be in the past.", "\u09AD\u09CD\u09B0\u09AE\u09A3\u09C7\u09B0 \u09A4\u09BE\u09B0\u09BF\u0996 \u0985\u09A4\u09C0\u09A4 \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964");
    visitDate = a.visitDate;
    address = "";
  }
  const base = discountFor(p, cust);
  const cp = a.couponId ? (db.coupons ?? []).find((x) => x.id === a.couponId) : void 0;
  if (a.couponId && (!cp || cp.customerId !== cust.id || cp.used)) return fail("This coupon cannot be used.", "\u098F\u0987 \u0995\u09C1\u09AA\u09A8 \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
  const useCoupon = !!cp && cp.pct > base;
  const pct = useCoupon ? cp.pct : base;
  const total = lineTotal(p.price, a.qty, pct);
  if (a.payment === "Wallet" && cust.balance < total) return fail("Not enough wallet balance. Please top up or pay by cash.", "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u09AF\u09A5\u09C7\u09B7\u09CD\u099F \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u09A8\u09C7\u0987\u0964 \u099F\u09AA-\u0986\u09AA \u0995\u09B0\u09C1\u09A8 \u0985\u09A5\u09AC\u09BE \u0995\u09CD\u09AF\u09BE\u09B6\u09C7 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7 \u0995\u09B0\u09C1\u09A8\u0964");
  const seq = db.seq + 1;
  const order = {
    id: `CF-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(seq).padStart(4, "0")}`,
    kind: p.category === "tour" ? "booking" : "order",
    customerId: cust.id,
    customerName: cust.name,
    phone: cust.phone,
    productId: p.id,
    productName: p.name,
    unit: p.unit,
    unitPrice: p.price,
    qty: a.qty,
    total,
    discountPct: pct,
    payment: a.payment,
    status: "Pending",
    address,
    visitDate,
    preorder: avail === "preorder",
    refunded: false,
    date: nowIso()
  };
  const usedCust = !useCoupon && (cust.discount ?? 0) > 0 && pct === cust.discount ? pct : 0;
  if (useCoupon) order.couponId = cp.id;
  if (pct > 0) order.discountSource = useCoupon ? "coupon" : usedCust ? "customer" : "product";
  if (usedCust) order.usedCustDiscount = usedCust;
  let next = { ...db, seq, orders: [order, ...db.orders] };
  if (usedCust) next = mapCustomer(next, cust.id, (c) => ({ ...c, discount: 0 }));
  if (useCoupon) next = { ...next, coupons: next.coupons.map((x) => x.id === a.couponId ? { ...x, used: true, orderId: order.id } : x) };
  if (avail === "available" && p.stock !== null) next = { ...next, products: next.products.map((x) => x.id === p.id ? { ...x, stock: x.stock - a.qty } : x) };
  if (a.payment === "Wallet") {
    next = mapCustomer(next, cust.id, (c) => ({ ...c, balance: c.balance - total }));
    next = addTxn(next, cust.id, "debit", total, { en: `Payment for ${order.id}`, bn: `${order.id} \u098F\u09B0 \u09AA\u09C7\u09AE\u09C7\u09A8\u09CD\u099F` });
  }
  return ok(next, order);
}
function setOrderStatus_(db, orderId, status, actor) {
  const o = db.orders.find((x) => x.id === orderId);
  if (!o) return fail("Order not found.", "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if ("customerId" in actor && (o.customerId !== actor.customerId || status !== "Cancelled" || o.status !== "Pending"))
    return fail("You can only cancel your own pending orders.", "\u0986\u09AA\u09A8\u09BF \u09B6\u09C1\u09A7\u09C1 \u09A8\u09BF\u099C\u09C7\u09B0 \u09AA\u09C7\u09A8\u09CD\u09A1\u09BF\u0982 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AC\u09BE\u09A4\u09BF\u09B2 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964");
  if (o.status === "Cancelled" || o.status === "Delivered") return fail("This order is closed and cannot be changed.", "\u098F\u0987 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u099A\u09C2\u09A1\u09BC\u09BE\u09A8\u09CD\u09A4, \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
  if (o.status === status) return fail("Status is already set.", "\u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8 \u0986\u0997\u09C7 \u09A5\u09C7\u0995\u09C7\u0987 \u098F\u099F\u09BF\u0964");
  if (!["Confirmed", "Delivered", "Cancelled"].includes(status)) return fail("Invalid status.", "\u0985\u09AC\u09C8\u09A7 \u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u099F\u09BE\u09B8\u0964");
  let next = { ...db, orders: db.orders.map((x) => x.id === orderId ? { ...x, status } : x) };
  if (status === "Cancelled") {
    if (o.payment === "Wallet" && !o.refunded) {
      next = { ...next, orders: next.orders.map((x) => x.id === orderId ? { ...x, refunded: true } : x) };
      next = mapCustomer(next, o.customerId, (c) => ({ ...c, balance: c.balance + o.total }));
      next = addTxn(next, o.customerId, "credit", o.total, { en: `Refund for cancelled ${o.id}`, bn: `\u09AC\u09BE\u09A4\u09BF\u09B2 ${o.id} \u098F\u09B0 \u09AB\u09C7\u09B0\u09A4` });
    }
    if (o.couponId) next = { ...next, coupons: next.coupons.map((x) => x.id === o.couponId ? { ...x, used: false, orderId: void 0 } : x) };
    if (o.usedCustDiscount) next = mapCustomer(next, o.customerId, (c) => (c.discount ?? 0) === 0 ? { ...c, discount: o.usedCustDiscount } : c);
    if (!o.preorder) next = { ...next, products: next.products.map((p) => p.id === o.productId && p.stock !== null ? { ...p, stock: p.stock + o.qty } : p) };
  }
  return ok(next, next.orders.find((x) => x.id === orderId));
}
function requestTopUp_(db, a) {
  const c = db.customers.find((x) => x.id === a.customerId);
  if (!c) return fail("Please log in first.", "\u0986\u0997\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  if (c.blocked) return fail("This account is blocked.", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964");
  if (!["bKash", "Nagad", "Cash"].includes(a.method)) return fail("Choose a payment method.", "\u09AA\u09C7\u09AE\u09C7\u09A8\u09CD\u099F \u09AA\u09A6\u09CD\u09A7\u09A4\u09BF \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
  if (!isInt(a.amount) || a.amount < 10 || a.amount > 1e5) return fail("Amount must be between \u09F310 and \u09F3100,000.", "\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3 \u09F3\u09E7\u09E6 \u09A5\u09C7\u0995\u09C7 \u09F3\u09E7,\u09E6\u09E6,\u09E6\u09E6\u09E6 \u098F\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  const refId = a.refId.trim();
  if (!/^[A-Za-z0-9]{4,24}$/.test(refId)) return fail("Reference / transaction ID: 4\u201324 letters or digits.", "\u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8 / \u099F\u09CD\u09B0\u09BE\u09A8\u099C\u09C7\u0995\u09B6\u09A8 \u0986\u0987\u09A1\u09BF: \u09EA\u2013\u09E8\u09EA\u099F\u09BF \u0985\u0995\u09CD\u09B7\u09B0 \u09AC\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE\u0964");
  if (db.topups.some((t2) => t2.refId.toLowerCase() === refId.toLowerCase())) return fail("This reference ID was already submitted.", "\u098F\u0987 \u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8 \u0986\u0987\u09A1\u09BF \u0986\u0997\u09C7\u0987 \u099C\u09AE\u09BE \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
  if (db.topups.filter((t2) => t2.customerId === c.id && t2.status === "Pending").length >= 5) return fail("You have too many pending requests. Please wait for approval.", "\u0985\u09A8\u09C7\u0995\u0997\u09C1\u09B2\u09CB \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u09AA\u09C7\u09A8\u09CD\u09A1\u09BF\u0982 \u0986\u099B\u09C7\u0964 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8\u09C7\u09B0 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8\u0964");
  const t = { id: uid("tp"), customerId: c.id, method: a.method, refId, amount: a.amount, status: "Pending", date: nowIso() };
  return ok({ ...db, topups: [t, ...db.topups] }, t);
}
function resolveTopUp_(db, id, approve) {
  const t = db.topups.find((x) => x.id === id);
  if (!t) return fail("Request not found.", "\u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (t.status !== "Pending") return fail("This request was already handled.", "\u098F\u0987 \u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u0986\u0997\u09C7\u0987 \u09A8\u09BF\u09B7\u09CD\u09AA\u09A4\u09CD\u09A4\u09BF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964");
  if (!db.customers.some((c) => c.id === t.customerId)) return fail("Customer not found.", "\u0997\u09CD\u09B0\u09BE\u09B9\u0995 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  let next = { ...db, topups: db.topups.map((x) => x.id === id ? { ...x, status: approve ? "Approved" : "Rejected" } : x) };
  if (approve) {
    next = mapCustomer(next, t.customerId, (c) => ({ ...c, balance: c.balance + t.amount }));
    next = addTxn(next, t.customerId, "credit", t.amount, { en: `Top-up via ${t.method} (${t.refId})`, bn: `${t.method} \u099F\u09AA-\u0986\u09AA (${t.refId})` });
  }
  return ok(next, next.topups.find((x) => x.id === id));
}
function adminAdjust_(db, customerId, mode, amount, reason) {
  const c = db.customers.find((x) => x.id === customerId);
  if (!c) return fail("Customer not found.", "\u0997\u09CD\u09B0\u09BE\u09B9\u0995 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (!isInt(amount) || amount < 1 || amount > 1e6) return fail("Enter a whole amount of at least \u09F31.", "\u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09F3\u09E7 \u098F\u09B0 \u09AA\u09C2\u09B0\u09CD\u09A3 \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09A6\u09BF\u09A8\u0964");
  const r = reason.trim();
  if (r.length < 3) return fail("A reason is required.", "\u0995\u09BE\u09B0\u09A3 \u09B2\u09BF\u0996\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  if (mode === "deduct" && amount > c.balance) return fail("Cannot deduct more than the current balance.", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8\u09C7\u09B0 \u09AC\u09C7\u09B6\u09BF \u0995\u09BE\u099F\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964");
  const delta = mode === "add" ? amount : -amount;
  let next = mapCustomer(db, customerId, (x) => ({ ...x, balance: x.balance + delta }));
  next = addTxn(next, customerId, mode === "add" ? "credit" : "debit", amount, { en: `Admin ${mode === "add" ? "credit" : "debit"}: ${r}`, bn: `\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 ${mode === "add" ? "\u099C\u09AE\u09BE" : "\u0995\u09B0\u09CD\u09A4\u09A8"}: ${r}` });
  return ok(next, null);
}
function setBlocked_(db, id, blocked) {
  if (!db.customers.some((c) => c.id === id)) return fail("Customer not found.", "\u0997\u09CD\u09B0\u09BE\u09B9\u0995 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  return ok(mapCustomer(db, id, (c) => ({ ...c, blocked })), null);
}
function upsertProduct_(db, p) {
  if (!p.name.en.trim() || !p.name.bn.trim()) return fail("Enter the name in both languages.", "\u09A6\u09C1\u0987 \u09AD\u09BE\u09B7\u09BE\u09A4\u09C7\u0987 \u09A8\u09BE\u09AE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (!p.desc.en.trim() || !p.desc.bn.trim()) return fail("Enter the description in both languages.", "\u09A6\u09C1\u0987 \u09AD\u09BE\u09B7\u09BE\u09A4\u09C7\u0987 \u09AC\u09BF\u09AC\u09B0\u09A3 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (!p.unit.en.trim() || !p.unit.bn.trim()) return fail("Enter the unit in both languages.", "\u09A6\u09C1\u0987 \u09AD\u09BE\u09B7\u09BE\u09A4\u09C7\u0987 \u098F\u0995\u0995 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (!isInt(p.price) || p.price < 1 || p.price > 1e6) return fail("Price must be a whole number of at least \u09F31.", "\u09A6\u09BE\u09AE \u0995\u09AE\u09AA\u0995\u09CD\u09B7\u09C7 \u09F3\u09E7 \u098F\u09B0 \u09AA\u09C2\u09B0\u09CD\u09A3 \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  if (p.stock !== null && (!isInt(p.stock) || p.stock < 0)) return fail("Stock must be 0 or more (or empty for unlimited).", "\u09B8\u09CD\u099F\u0995 \u09E6 \u09AC\u09BE \u09A4\u09BE\u09B0 \u09AC\u09C7\u09B6\u09BF \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7 (\u0985\u09B8\u09C0\u09AE\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09AB\u09BE\u0981\u0995\u09BE)\u0964");
  if (p.image && !okImg(p.image)) return fail("That photo is not valid. Please upload it again.", "\u099B\u09AC\u09BF\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964 \u0986\u09AC\u09BE\u09B0 \u0986\u09AA\u09B2\u09CB\u09A1 \u0995\u09B0\u09C1\u09A8\u0964");
  if (p.discount !== void 0 && (!isInt(p.discount) || p.discount < 0 || p.discount > 90)) return fail("Discount must be 0\u201390%.", "\u099B\u09BE\u09A1\u09BC \u09E6\u2013\u09EF\u09E6% \u098F\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  const exists = db.products.some((x) => x.id === p.id);
  return ok({ ...db, products: exists ? db.products.map((x) => x.id === p.id ? p : x) : [...db.products, p] }, null);
}
function deleteProduct_(db, id) {
  if (!db.products.some((x) => x.id === id)) return fail("Product not found.", "\u09AA\u09A3\u09CD\u09AF \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  return ok({ ...db, products: db.products.filter((x) => x.id !== id) }, null);
}
function setCustomerDiscount_(db, id, pct) {
  if (!db.customers.some((c) => c.id === id)) return fail("Customer not found.", "\u0997\u09CD\u09B0\u09BE\u09B9\u0995 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (!isInt(pct) || pct < 0 || pct > 90) return fail("Discount must be 0\u201390%.", "\u099B\u09BE\u09A1\u09BC \u09E6\u2013\u09EF\u09E6% \u098F\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964");
  return ok(mapCustomer(db, id, (c) => ({ ...c, discount: pct })), null);
}
function setColors_(db, colors) {
  if (!Object.values(colors).every(hexOk)) return fail("Enter every colour as a hex code like #16261D.", "\u09AA\u09CD\u09B0\u09A4\u09BF\u099F\u09BF \u09B0\u0982 #16261D \u098F\u09B0 \u09AE\u09A4\u09CB \u09B9\u09C7\u0995\u09CD\u09B8 \u0995\u09CB\u09A1\u09C7 \u09A6\u09BF\u09A8\u0964");
  return ok({ ...db, settings: { ...db.settings, colors } }, null);
}
function setSiteImage_(db, key, src) {
  const images = { ...db.settings.images };
  if (src === null) delete images[key];
  else {
    if (!okImg(src)) return fail("That photo is not valid.", "\u099B\u09AC\u09BF\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
    images[key] = src;
  }
  return ok({ ...db, settings: { ...db.settings, images } }, null);
}
function addGalleryImage_(db, src) {
  if (!okImg(src)) return fail("That photo is not valid.", "\u099B\u09AC\u09BF\u099F\u09BF \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964");
  if (db.settings.gallery.length >= 12) return fail("The gallery can hold up to 12 extra photos.", "\u0997\u09CD\u09AF\u09BE\u09B2\u09BE\u09B0\u09BF\u09A4\u09C7 \u09B8\u09B0\u09CD\u09AC\u09CB\u099A\u09CD\u099A \u09E7\u09E8\u099F\u09BF \u0985\u09A4\u09BF\u09B0\u09BF\u0995\u09CD\u09A4 \u099B\u09AC\u09BF \u09B0\u09BE\u0996\u09BE \u09AF\u09BE\u09AF\u09BC\u0964");
  return ok({ ...db, settings: { ...db.settings, gallery: [...db.settings.gallery, src] } }, null);
}
function removeGalleryImage_(db, index) {
  return ok({ ...db, settings: { ...db.settings, gallery: db.settings.gallery.filter((_, i) => i !== index) } }, null);
}
function submitReview_(db, a) {
  const c = db.customers.find((x) => x.id === a.customerId);
  if (!c) return fail("Please log in to write a review.", "\u09B0\u09BF\u09AD\u09BF\u0989 \u09B2\u09BF\u0996\u09A4\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  if (c.blocked) return fail("Your account is blocked.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964");
  const text = a.text.trim().replace(/\s+/g, " ");
  if (!isInt(a.rating) || a.rating < 1 || a.rating > 5) return fail("Choose a rating from 1 to 5.", "\u09E7 \u09A5\u09C7\u0995\u09C7 \u09EB \u09B0\u09C7\u099F\u09BF\u0982 \u09A6\u09BF\u09A8\u0964");
  if (text.length < 5) return fail("Please write a few words.", "\u0995\u09AF\u09BC\u09C7\u0995\u099F\u09BF \u09B6\u09AC\u09CD\u09A6 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (text.length > 500) return fail("Please keep it under 500 characters.", "\u09EB\u09E6\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  const mine = (db.reviews ?? []).filter((r2) => r2.customerId === c.id);
  if (mine.filter((r2) => r2.status === "Pending").length >= 2) return fail("You already have reviews waiting for approval.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u09B0\u09BF\u09AD\u09BF\u0989 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8\u09C7\u09B0 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE\u09AF\u09BC \u0986\u099B\u09C7\u0964");
  if (mine.length >= 10) return fail("Review limit reached.", "\u09B0\u09BF\u09AD\u09BF\u0989\u09AF\u09BC\u09C7\u09B0 \u09B8\u09C0\u09AE\u09BE \u09B6\u09C7\u09B7\u0964");
  const r = { id: uid("r"), customerId: c.id, name: c.name, rating: a.rating, text, status: "Pending", date: nowIso() };
  return ok({ ...db, reviews: [r, ...db.reviews ?? []] }, r);
}
function resolveReview_(db, id, approve) {
  const r = (db.reviews ?? []).find((x) => x.id === id);
  if (!r) return fail("Review not found.", "\u09B0\u09BF\u09AD\u09BF\u0989 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  const next = { ...db, reviews: db.reviews.map((x) => x.id === id ? { ...x, status: approve ? "Approved" : "Rejected" } : x) };
  return ok(approve ? grantCoupon(next, r.customerId, "review", r.id) : next, null);
}
function deleteReview_(db, id) {
  return ok({ ...db, reviews: (db.reviews ?? []).filter((x) => x.id !== id) }, null);
}
function grantCoupon(db, customerId, reason, sourceId) {
  if ((db.coupons ?? []).some((c2) => c2.sourceId === sourceId)) return db;
  const had5 = (db.coupons ?? []).some((c2) => c2.customerId === customerId && c2.pct === 5);
  const pct = reason === "moment" && had5 ? 2 : 5;
  const code = "CF" + Math.random().toString(36).slice(2, 6).toUpperCase() + String(pct);
  const c = { id: uid("cp"), customerId, pct, reason, sourceId, code, used: false, date: nowIso() };
  return { ...db, coupons: [c, ...db.coupons ?? []] };
}
function submitProof_(db, a) {
  const c = db.customers.find((x) => x.id === a.customerId);
  if (!c) return fail("Please log in first.", "\u0986\u0997\u09C7 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  if (c.blocked) return fail("Your account is blocked.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964");
  if (a.kind !== "moment" && a.kind !== "social") return fail("Invalid type.", "\u0985\u09AC\u09C8\u09A7 \u09A7\u09B0\u09A8\u0964");
  if (!okImg(a.image)) return fail("Please choose a photo.", "\u098F\u0995\u099F\u09BF \u099B\u09AC\u09BF \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964");
  const caption = a.caption.trim().replace(/\s+/g, " ");
  if (caption.length > 200) return fail("Keep the note under 200 characters.", "\u09A8\u09CB\u099F \u09E8\u09E6\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  const mine = (db.submissions ?? []).filter((s2) => s2.customerId === c.id && s2.kind === a.kind);
  if (mine.filter((s2) => s2.status === "Pending").length >= 3) return fail("You already have items waiting for approval.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09BF\u099B\u09C1 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8\u09C7\u09B0 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE\u09AF\u09BC \u0986\u099B\u09C7\u0964");
  if (mine.length >= 20) return fail("Limit reached.", "\u09B8\u09C0\u09AE\u09BE \u09B6\u09C7\u09B7\u0964");
  const s = { id: uid("sb"), customerId: c.id, name: c.name, kind: a.kind, image: a.image, caption, status: "Pending", date: nowIso() };
  return ok({ ...db, submissions: [s, ...db.submissions ?? []] }, s);
}
function resolveSubmission_(db, id, approve) {
  const s = (db.submissions ?? []).find((x) => x.id === id);
  if (!s) return fail("Not found.", "\u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  const next = { ...db, submissions: db.submissions.map((x) => x.id === id ? { ...x, status: approve ? "Approved" : "Rejected" } : x) };
  return ok(approve ? grantCoupon(next, s.customerId, s.kind, s.id) : next, null);
}
function deleteSubmission_(db, id) {
  return ok({ ...db, submissions: (db.submissions ?? []).filter((x) => x.id !== id) }, null);
}
function addOrderNote_(db, orderId, text) {
  const o = db.orders.find((x) => x.id === orderId);
  if (!o) return fail("Order not found.", "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  const tx = text.trim().replace(/\s+/g, " ");
  if (tx.length < 2) return fail("Write a short message.", "\u098F\u0995\u099F\u09BF \u099B\u09CB\u099F \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (tx.length > 300) return fail("Keep it under 300 characters.", "\u09E9\u09E6\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  const notes = [...o.notes ?? [], { text: tx, date: nowIso() }];
  return ok({ ...db, orders: db.orders.map((x) => x.id === orderId ? { ...x, notes } : x) }, null);
}
function removeOrderDiscount_(db, orderId) {
  const o = db.orders.find((x) => x.id === orderId);
  if (!o) return fail("Order not found.", "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  if (!o.discountPct) return fail("This order has no discount.", "\u098F\u0987 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0\u09C7 \u0995\u09CB\u09A8\u09CB \u099B\u09BE\u09A1\u09BC \u09A8\u09C7\u0987\u0964");
  if (o.status !== "Pending" && o.status !== "Confirmed") return fail("Only pending or confirmed orders can be changed.", "\u09B6\u09C1\u09A7\u09C1 \u09AA\u09C7\u09A8\u09CD\u09A1\u09BF\u0982 \u09AC\u09BE \u0995\u09A8\u09AB\u09BE\u09B0\u09CD\u09AE\u09A1 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AC\u09A6\u09B2\u09BE\u09A8\u09CB \u09AF\u09BE\u09AF\u09BC\u0964");
  const full = lineTotal(o.unitPrice, o.qty, 0);
  const diff = full - o.total;
  let next = db;
  if (o.payment === "Wallet" && !o.refunded && diff > 0) {
    const c = db.customers.find((x) => x.id === o.customerId);
    if (!c || c.balance < diff) return fail(`The customer's wallet is short by ${money0(diff - (c?.balance ?? 0))}. Ask them to top up, or keep the discount.`, `\u0997\u09CD\u09B0\u09BE\u09B9\u0995\u09C7\u09B0 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 ${money0(diff - (c?.balance ?? 0))} \u0995\u09AE \u0986\u099B\u09C7\u0964 \u099F\u09AA-\u0986\u09AA \u0995\u09B0\u09A4\u09C7 \u09AC\u09B2\u09C1\u09A8, \u0985\u09A5\u09AC\u09BE \u099B\u09BE\u09A1\u09BC \u09B0\u09BE\u0996\u09C1\u09A8\u0964`);
    next = mapCustomer(next, o.customerId, (x) => ({ ...x, balance: x.balance - diff }));
    next = addTxn(next, o.customerId, "debit", diff, { en: `Discount removed on ${o.id}`, bn: `${o.id} \u098F\u09B0 \u099B\u09BE\u09A1\u09BC \u09AC\u09BE\u09A4\u09BF\u09B2` });
  }
  const note = { text: `The ${o.discountPct}% discount on this order was removed. New total: ${money0(full)}.`, date: nowIso() };
  next = { ...next, orders: next.orders.map((x) => x.id === orderId ? { ...x, total: full, discountWas: o.discountPct, discountPct: 0, discountSource: void 0, notes: [...x.notes ?? [], note] } : x) };
  return ok(next, null);
}
var money0 = (n) => "\u09F3" + n;
function addCustomerReply_(db, orderId, customerId, text) {
  const o = db.orders.find((x) => x.id === orderId);
  if (!o || o.customerId !== customerId) return fail("Order not found.", "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964");
  const c = db.customers.find((x) => x.id === customerId);
  if (!c || c.blocked) return fail("Your account is blocked.", "\u0986\u09AA\u09A8\u09BE\u09B0 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964");
  const tx = text.trim().replace(/\s+/g, " ");
  if (tx.length < 2) return fail("Write a short message.", "\u098F\u0995\u099F\u09BF \u099B\u09CB\u099F \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  if (tx.length > 300) return fail("Keep it under 300 characters.", "\u09E9\u09E6\u09E6 \u0985\u0995\u09CD\u09B7\u09B0\u09C7\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964");
  const notes = o.notes ?? [];
  if (notes.filter((n) => n.from === "customer").length >= 15) return fail("Message limit reached for this order. Please call the farm.", "\u098F\u0987 \u0985\u09B0\u09CD\u09A1\u09BE\u09B0\u09C7\u09B0 \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE\u09B0 \u09B8\u09C0\u09AE\u09BE \u09B6\u09C7\u09B7\u0964 \u09AB\u09BE\u09B0\u09CD\u09AE\u09C7 \u09AB\u09CB\u09A8 \u0995\u09B0\u09C1\u09A8\u0964");
  return ok({ ...db, orders: db.orders.map((x) => x.id === orderId ? { ...x, notes: [...notes, { text: tx, date: nowIso(), from: "customer" }] } : x) }, null);
}
var depth = 0;
var last = null;
function rec(name, f) {
  return (db, ...a) => {
    if (depth === 0) last = { name, args: a };
    depth++;
    try {
      return f(db, ...a);
    } finally {
      depth--;
    }
  };
}
var signup = rec("signup", signup_);
var verifyLogin = rec("verifyLogin", verifyLogin_);
var updateProfile = rec("updateProfile", updateProfile_);
var changePassword = rec("changePassword", changePassword_);
var adminResetPassword = rec("adminResetPassword", adminResetPassword_);
var placeOrder = rec("placeOrder", placeOrder_);
var setOrderStatus = rec("setOrderStatus", setOrderStatus_);
var requestTopUp = rec("requestTopUp", requestTopUp_);
var resolveTopUp = rec("resolveTopUp", resolveTopUp_);
var adminAdjust = rec("adminAdjust", adminAdjust_);
var setBlocked = rec("setBlocked", setBlocked_);
var upsertProduct = rec("upsertProduct", upsertProduct_);
var deleteProduct = rec("deleteProduct", deleteProduct_);
var setCustomerDiscount = rec("setCustomerDiscount", setCustomerDiscount_);
var setColors = rec("setColors", setColors_);
var setSiteImage = rec("setSiteImage", setSiteImage_);
var addGalleryImage = rec("addGalleryImage", addGalleryImage_);
var removeGalleryImage = rec("removeGalleryImage", removeGalleryImage_);
var submitReview = rec("submitReview", submitReview_);
var resolveReview = rec("resolveReview", resolveReview_);
var deleteReview = rec("deleteReview", deleteReview_);
var submitProof = rec("submitProof", submitProof_);
var resolveSubmission = rec("resolveSubmission", resolveSubmission_);
var deleteSubmission = rec("deleteSubmission", deleteSubmission_);
var addOrderNote = rec("addOrderNote", addOrderNote_);
var removeOrderDiscount = rec("removeOrderDiscount", removeOrderDiscount_);
var addCustomerReply = rec("addCustomerReply", addCustomerReply_);
var ACTIONS = { signup, verifyLogin, updateProfile, changePassword, adminResetPassword, placeOrder, setOrderStatus, requestTopUp, resolveTopUp, adminAdjust, setBlocked, upsertProduct, deleteProduct, setCustomerDiscount, setColors, setSiteImage, addGalleryImage, removeGalleryImage, submitReview, resolveReview, deleteReview, submitProof, resolveSubmission, deleteSubmission, addOrderNote, removeOrderDiscount, addCustomerReply };

// src/data/seed.ts
function seedDb() {
  return {
    seq: 0,
    reviews: [],
    coupons: [],
    submissions: [],
    products: [
      {
        id: "mango",
        category: "fruit",
        imageKey: "mango",
        price: 120,
        stock: null,
        availability: "preorder",
        name: { en: "Mango", bn: "\u0986\u09AE" },
        unit: { en: "per kg", bn: "\u09AA\u09CD\u09B0\u09A4\u09BF \u0995\u09C7\u099C\u09BF" },
        desc: { en: "Seasonal, organically grown Dinajpur mangoes, picked ripe and packed the same day.", bn: "\u09A6\u09BF\u09A8\u09BE\u099C\u09AA\u09C1\u09B0\u09C7\u09B0 \u09AE\u09CC\u09B8\u09C1\u09AE\u09BF \u099C\u09C8\u09AC \u0986\u09AE \u2014 \u09AA\u09BE\u0995\u09BE \u0985\u09AC\u09B8\u09CD\u09A5\u09BE\u09AF\u09BC \u09A4\u09C1\u09B2\u09C7 \u09B8\u09C7\u09A6\u09BF\u09A8\u0987 \u09AA\u09CD\u09AF\u09BE\u0995\u09BF\u0982\u0964" },
        season: { en: "May \u2013 July", bn: "\u09AE\u09C7 \u2013 \u099C\u09C1\u09B2\u09BE\u0987" }
      },
      {
        id: "litchi",
        category: "fruit",
        imageKey: "litchi",
        price: 400,
        stock: null,
        availability: "preorder",
        name: { en: "Litchi", bn: "\u09B2\u09BF\u099A\u09C1" },
        unit: { en: "per 100 pcs", bn: "\u09AA\u09CD\u09B0\u09A4\u09BF \u09E7\u09E6\u09E6 \u09AA\u09BF\u09B8" },
        desc: { en: "Chemical-free litchi, sweet and juicy, picked by hand in clusters.", bn: "\u09B0\u09BE\u09B8\u09BE\u09AF\u09BC\u09A8\u09BF\u0995\u09AE\u09C1\u0995\u09CD\u09A4 \u09B2\u09BF\u099A\u09C1 \u2014 \u09B0\u09B8\u09C7 \u09AD\u09B0\u09BE, \u09AE\u09BF\u09B7\u09CD\u099F\u09BF, \u09B9\u09BE\u09A4\u09C7 \u09AC\u09BE\u099B\u09BE\u0987 \u0995\u09B0\u09BE\u0964" },
        season: { en: "May \u2013 June", bn: "\u09AE\u09C7 \u2013 \u099C\u09C1\u09A8" }
      },
      {
        id: "papaya",
        category: "fruit",
        imageKey: "papaya",
        price: 50,
        stock: 200,
        availability: "available",
        name: { en: "Papaya", bn: "\u09AA\u09C7\u0981\u09AA\u09C7" },
        unit: { en: "per kg", bn: "\u09AA\u09CD\u09B0\u09A4\u09BF \u0995\u09C7\u099C\u09BF" },
        desc: { en: "Farm-fresh papaya, naturally grown and sold straight from the orchard.", bn: "\u09AC\u09BE\u0997\u09BE\u09A8 \u09A5\u09C7\u0995\u09C7 \u09B8\u09B0\u09BE\u09B8\u09B0\u09BF \u09A4\u09BE\u099C\u09BE, \u09AA\u09CD\u09B0\u09BE\u0995\u09C3\u09A4\u09BF\u0995\u09AD\u09BE\u09AC\u09C7 \u09AB\u09B2\u09BE\u09A8\u09CB \u09AA\u09C7\u0981\u09AA\u09C7\u0964" },
        note: { en: "50% cheaper than market", bn: "\u09AC\u09BE\u099C\u09BE\u09B0\u09C7\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u09EB\u09E6% \u0995\u09AE" },
        season: { en: "Most of the year", bn: "\u09AA\u09CD\u09B0\u09BE\u09AF\u09BC \u09B8\u09BE\u09B0\u09BE \u09AC\u099B\u09B0" }
      },
      {
        id: "shalbon",
        category: "tour",
        imageKey: "shalbon",
        price: 100,
        stock: null,
        availability: "available",
        name: { en: "Shalbon Nature Walk", bn: "\u09B6\u09BE\u09B2\u09AC\u09A8 \u09AD\u09CD\u09B0\u09AE\u09A3" },
        unit: { en: "per person", bn: "\u09AA\u09CD\u09B0\u09A4\u09BF \u099C\u09A8" },
        desc: { en: "A guided walk through the Sal forest, with time for orchard photography.", bn: "\u09B6\u09BE\u09B2\u09AC\u09A8\u09C7\u09B0 \u09AD\u09C7\u09A4\u09B0 \u0997\u09BE\u0987\u09A1\u09C7\u09A1 \u09B9\u09BE\u0981\u099F\u09BE, \u09B8\u0999\u09CD\u0997\u09C7 \u09AC\u09BE\u0997\u09BE\u09A8\u09C7 \u099B\u09AC\u09BF \u09A4\u09CB\u09B2\u09BE\u09B0 \u09B8\u09C1\u09AF\u09CB\u0997\u0964" },
        season: { en: "All year", bn: "\u09B8\u09BE\u09B0\u09BE \u09AC\u099B\u09B0" }
      },
      {
        id: "daypass",
        category: "tour",
        imageKey: "farm",
        price: 250,
        stock: null,
        availability: "available",
        name: { en: "Farm Day Pass", bn: "\u09AB\u09BE\u09B0\u09CD\u09AE \u09A1\u09C7 \u09AA\u09BE\u09B8" },
        unit: { en: "per person", bn: "\u09AA\u09CD\u09B0\u09A4\u09BF \u099C\u09A8" },
        desc: { en: "Forest walk, orchard tour and a light seasonal fruit tasting.", bn: "\u09B6\u09BE\u09B2\u09AC\u09A8 \u09AD\u09CD\u09B0\u09AE\u09A3, \u09AC\u09BE\u0997\u09BE\u09A8 \u0998\u09C1\u09B0\u09C7 \u09A6\u09C7\u0996\u09BE \u098F\u09AC\u0982 \u09AE\u09CC\u09B8\u09C1\u09AE\u09BF \u09AB\u09B2 \u099A\u09C7\u0996\u09C7 \u09A6\u09C7\u0996\u09BE\u0964" },
        season: { en: "All year", bn: "\u09B8\u09BE\u09B0\u09BE \u09AC\u099B\u09B0" }
      }
    ],
    customers: [],
    txns: [],
    topups: [],
    orders: [],
    settings: { colors: { ...defaultColors }, images: {}, gallery: [] }
  };
}

// src/server/roles.ts
var CUSTOMER_ONLY = /* @__PURE__ */ new Set(["updateProfile", "changePassword", "placeOrder", "requestTopUp", "submitReview", "submitProof", "addCustomerReply"]);
var BOTH = /* @__PURE__ */ new Set(["setOrderStatus"]);
var PUBLIC = /* @__PURE__ */ new Set(["signup", "verifyLogin"]);

// src/server/handler.ts
var err = (en, bn, status = 400, code) => ({ status, json: { ok: false, error: { en, bn }, code } });
var AUTH = () => err("Please log in again.", "\u0986\u09AC\u09BE\u09B0 \u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8\u0964", 401, "auth");
var enc = new TextEncoder();
var b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
var same = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
async function mint(env, who, hours) {
  const body = b64(enc.encode(JSON.stringify({ ...who, exp: (env.now?.() ?? Date.now()) + hours * 36e5 })));
  return body + "." + b64(await hmac(env.secret, body));
}
async function verify(env, token) {
  if (typeof token !== "string" || token.length > 400) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !same(b64(await hmac(env.secret, body)), sig)) return null;
  try {
    const p = JSON.parse(new TextDecoder().decode(unb64(body)));
    if (typeof p.exp !== "number" || p.exp < (env.now?.() ?? Date.now())) return null;
    if (p.role === "admin") return { role: "admin" };
    if (p.role === "customer" && typeof p.id === "string") return { role: "customer", id: p.id };
  } catch {
  }
  return null;
}
var blankPw = (c) => ({ ...c, salt: "", hash: "" });
function viewFor(db, who) {
  const pub = { ...db, customers: [], orders: [], topups: [], txns: [], coupons: [], reviews: db.reviews.filter((r) => r.status === "Approved"), submissions: db.submissions.filter((s) => s.status === "Approved") };
  if (!who) return pub;
  if (who.role === "admin") return { ...db, customers: db.customers.map(blankPw) };
  const id = who.id;
  return {
    ...pub,
    customers: db.customers.filter((c) => c.id === id).map(blankPw),
    orders: db.orders.filter((o) => o.customerId === id),
    topups: db.topups.filter((t) => t.customerId === id),
    txns: db.txns.filter((t) => t.customerId === id),
    coupons: db.coupons.filter((c) => c.customerId === id),
    reviews: db.reviews.filter((r) => r.status === "Approved" || r.customerId === id),
    submissions: db.submissions.filter((s) => s.status === "Approved" || s.customerId === id)
  };
}
function bindArgs(name, args, who) {
  if (!Array.isArray(args) || args.length > 8) return null;
  const a = [...args];
  if (who.role === "admin") return CUSTOMER_ONLY.has(name) ? null : a;
  if (!CUSTOMER_ONLY.has(name) && !BOTH.has(name)) return null;
  const id = who.id;
  switch (name) {
    case "updateProfile":
    case "changePassword":
      return [id, ...a.slice(1)];
    case "placeOrder":
    case "requestTopUp":
    case "submitReview":
    case "submitProof":
      return [{ ...a[0], customerId: id }];
    case "addCustomerReply":
      return [a[0], id, a[2]];
    case "setOrderStatus":
      return [a[0], a[1], { customerId: id }];
  }
  return null;
}
var fails = /* @__PURE__ */ new Map();
function braked(key, now) {
  const f = fails.get(key);
  return f && f.until > now ? Math.ceil((f.until - now) / 1e3) : 0;
}
function failed(key, now) {
  const f = fails.get(key) ?? { n: 0, until: 0 };
  f.n++;
  if (f.n >= 5) {
    f.n = 0;
    f.until = now + 6e4;
  }
  fails.set(key, f);
  if (fails.size > 5e3) fails.clear();
}
async function load(store2) {
  const g = await store2.get();
  return g.doc ? { doc: g.doc, version: g.version } : { doc: seedDb(), version: null };
}
async function mutate(store2, fn) {
  for (let i = 0; i < 6; i++) {
    const { doc, version } = await load(store2);
    const r = fn(doc);
    if (!r.ok) return { r, version: version ?? 0 };
    const v = await store2.cas(version, r.db);
    if (v !== null) return { r, version: v };
  }
  return null;
}
async function handle(body, store2, env) {
  const now = env.now?.() ?? Date.now();
  const op = body?.op;
  const reply = async (who, extra = {}, since) => {
    const { doc, version } = await load(store2);
    if (since !== void 0 && since === version) return { status: 200, json: { ok: true, unchanged: true, version, ...extra } };
    return { status: 200, json: { ok: true, version: version ?? 0, db: viewFor(doc, who), ...extra } };
  };
  try {
    if (op === "view") {
      const who = body.token ? await verify(env, body.token) : null;
      if (body.token && !who) return AUTH();
      if (who?.role === "customer") {
        const { doc } = await load(store2);
        if (!doc.customers.some((c) => c.id === who.id)) return AUTH();
      }
      return await reply(who, {}, typeof body.since === "number" ? body.since : void 0);
    }
    if (op === "adminLogin") {
      const key = "admin", wait = braked(key, now);
      if (wait) return { status: 429, json: { ok: false, wait, error: { en: `Too many tries. Wait ${wait}s.`, bn: `\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u09AD\u09C1\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 ${wait} \u09B8\u09C7\u0995\u09C7\u09A8\u09CD\u09A1 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8\u0964` } } };
      const good = env.adminUser && env.adminPass && same(String(body.u ?? "").trim(), env.adminUser) && same(String(body.p ?? "").trim(), env.adminPass);
      if (!good) {
        failed(key, now);
        return { status: 401, json: { ok: false, error: { en: "Wrong username or password.", bn: "\u0987\u0989\u099C\u09BE\u09B0\u09A8\u09C7\u09AE \u09AC\u09BE \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09A0\u09BF\u0995 \u09A8\u09AF\u09BC\u0964" } } };
      }
      fails.delete(key);
      const who = { role: "admin" };
      return await reply(who, { token: await mint(env, who, 12) });
    }
    if (op === "login" || op === "signup") {
      const key = "c:" + String(body.phone ?? body.a?.phone ?? "").slice(0, 20), wait = braked(key, now);
      if (wait) return { status: 429, json: { ok: false, error: { en: `Too many tries. Wait ${wait}s.`, bn: `\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u09AD\u09C1\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 ${wait} \u09B8\u09C7\u0995\u09C7\u09A8\u09CD\u09A1 \u0985\u09AA\u09C7\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8\u0964` } } };
      let id;
      if (op === "login") {
        const { doc } = await load(store2);
        const r = ACTIONS.verifyLogin(doc, String(body.phone ?? ""), String(body.password ?? ""));
        if (!r.ok) {
          failed(key, now);
          return { status: 401, json: { ok: false, error: r.error } };
        }
        id = r.data;
        if (doc.customers.find((c) => c.id === id)?.blocked) return err("This account is blocked. Please contact the farm.", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964 \u09AB\u09BE\u09B0\u09CD\u09AE\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964", 403);
      } else {
        const a = body.a ?? {};
        const m = await mutate(store2, (d) => ACTIONS.signup(d, { name: String(a.name ?? ""), phone: String(a.phone ?? ""), password: String(a.password ?? ""), address: String(a.address ?? "") }));
        if (!m) return err("The farm is busy, please try again.", "\u09AB\u09BE\u09B0\u09CD\u09AE \u098F\u0996\u09A8 \u09AC\u09CD\u09AF\u09B8\u09CD\u09A4, \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964", 503);
        if (!m.r.ok) return { status: 400, json: { ok: false, error: m.r.error } };
        id = m.r.data;
      }
      fails.delete(key);
      const who = { role: "customer", id };
      return await reply(who, { token: await mint(env, who, 24 * 30) });
    }
    if (op === "act") {
      const who = await verify(env, body.token);
      if (!who) return AUTH();
      const name = String(body.name);
      const fn = Object.prototype.hasOwnProperty.call(ACTIONS, name) ? ACTIONS[name] : null;
      if (!fn || PUBLIC.has(name)) return err("Unknown action.", "\u0985\u099C\u09BE\u09A8\u09BE \u0995\u09BE\u099C\u0964");
      const args = bindArgs(name, body.args, who);
      if (!args) return err("Not allowed.", "\u0985\u09A8\u09C1\u09AE\u09A4\u09BF \u09A8\u09C7\u0987\u0964", 403);
      if (who.role === "customer") {
        const { doc: doc2 } = await load(store2);
        const me = doc2.customers.find((c) => c.id === who.id);
        if (!me) return AUTH();
        if (me.blocked) return err("This account is blocked. Please contact the farm.", "\u098F\u0987 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09AC\u09CD\u09B2\u0995 \u0995\u09B0\u09BE \u0986\u099B\u09C7\u0964 \u09AB\u09BE\u09B0\u09CD\u09AE\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8\u0964", 403);
      }
      const m = await mutate(store2, (d) => fn(d, ...args));
      if (!m) return err("The farm is busy, please try again.", "\u09AB\u09BE\u09B0\u09CD\u09AE \u098F\u0996\u09A8 \u09AC\u09CD\u09AF\u09B8\u09CD\u09A4, \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964", 503);
      if (!m.r.ok) return { status: 200, json: { ok: false, error: m.r.error } };
      const { doc } = await load(store2);
      return { status: 200, json: { ok: true, version: m.version, data: m.r.data, db: viewFor(doc, who) } };
    }
    return err("Bad request.", "\u09AD\u09C1\u09B2 \u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u0964");
  } catch (e) {
    console.error(e);
    return err("Something went wrong on the server.", "\u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964", 500);
  }
}

// src/server/edge.ts
var URL_ = Deno.env.get("SUPABASE_URL") ?? "";
var KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
var H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
var store = {
  async get() {
    const r = await fetch(`${URL_}/rest/v1/cf_state?id=eq.1&select=doc,version`, { headers: H });
    if (!r.ok) throw new Error("db read " + r.status + " " + await r.text());
    const rows = await r.json();
    return rows[0] ? { doc: rows[0].doc, version: Number(rows[0].version) } : { doc: null, version: 0 };
  },
  async cas(expected, doc) {
    const r = await fetch(`${URL_}/rest/v1/rpc/cf_cas`, { method: "POST", headers: H, body: JSON.stringify({ expected: expected ?? 0, newdoc: doc }) });
    if (!r.ok) throw new Error("db write " + r.status + " " + await r.text());
    const v = await r.json();
    return v === null ? null : Number(v);
  }
};
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: CORS });
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: { en: "Bad request.", bn: "\u09AD\u09C1\u09B2 \u0985\u09A8\u09C1\u09B0\u09CB\u09A7\u0964" } }), { status: 400, headers: { ...CORS, "Content-Type": "application/json" } });
  }
  const env = { adminUser: (Deno.env.get("ADMIN_USER") ?? "").trim(), adminPass: (Deno.env.get("ADMIN_PASS") ?? "").trim(), secret: (Deno.env.get("TOKEN_SECRET") ?? "").trim() };
  if (!env.secret || env.secret.length < 16 || !env.adminUser || !env.adminPass) {
    return new Response(JSON.stringify({ ok: false, error: { en: "Server is not set up yet (secrets missing).", bn: "\u09B8\u09BE\u09B0\u09CD\u09AD\u09BE\u09B0 \u098F\u0996\u09A8\u09CB \u09B8\u09C7\u099F\u0986\u09AA \u09B9\u09AF\u09BC\u09A8\u09BF\u0964" } }), { status: 500, headers: { ...CORS, "Content-Type": "application/json" } });
  }
  const out = await handle(body, store, env);
  return new Response(JSON.stringify(out.json), { status: out.status, headers: { ...CORS, "Content-Type": "application/json" } });
});
