'use strict';
/* Pricing engine. The server is the only place where prices, offers and coupons are calculated.
   All money is handled in halalas (integers) and returned in SAR with two decimals. */
const H = n => Math.round(Number(n) * 100);
const S = h => Math.round(h) / 100;
const dayEnd = 86399999;
function isLive(x, now) {
  if (x.active === false) return false;
  if (x.start && now < Date.parse(x.start)) return false;
  if (x.end && now > Date.parse(x.end) + dayEnd) return false;
  return true;
}
function applies(p, prod) {
  return (Array.isArray(p.productIds) && p.productIds.includes(prod.id)) ||
         (Array.isArray(p.categoryIds) && p.categoryIds.includes(prod.cat));
}
/* what a promotion does to one cart line: { total (halalas), free (units) } */
function applyPromo(p, unit, qty) {
  const base = unit * qty;
  let total = base, free = 0;
  if (p.type === 'percent') total = Math.round(base * (1 - Math.min(100, Math.max(0, +p.value)) / 100));
  else if (p.type === 'amount') total = Math.max(0, unit - H(p.value)) * qty;
  else if (p.type === 'bogo') {
    const buy = Math.max(1, +p.buy || 1), get = Math.max(1, +p.get || 1), g = buy + get;
    free = Math.floor(qty / g) * get; total = unit * (qty - free);
  } else if (p.type === 'bundle') {
    const n = Math.max(2, +p.bundleQty || 2), groups = Math.floor(qty / n);
    total = groups * H(p.bundlePrice) + (qty - groups * n) * unit;
  }
  return { total: Math.min(base, total), free };
}
function promoLabel(p) {
  if (p.label && (p.label.en || p.label.ar)) return { en: p.label.en || p.label.ar, ar: p.label.ar || p.label.en };
  if (p.type === 'percent') return { en: `${+p.value}% off`, ar: `خصم ${+p.value}%` };
  if (p.type === 'amount') return { en: `SAR ${+p.value} off`, ar: `خصم ${+p.value} ر.س` };
  if (p.type === 'bogo') {
    const b = +p.buy || 1, g = +p.get || 1;
    return { en: `Buy ${b} get ${g} free`, ar: `اشترِ ${b} واحصل على ${g} مجانًا` };
  }
  if (p.type === 'bundle') return { en: `Any ${+p.bundleQty} for SAR ${+p.bundlePrice}`, ar: `أي ${+p.bundleQty} بسعر ${+p.bundlePrice} ر.س` };
  return { en: '', ar: '' };
}
/* best promotion for a product (lowest price for the customer) */
function bestPromo(db, prod, qty, now) {
  const unit = H(prod.price);
  let best = null;
  for (const p of db.promotions || []) {
    if (!isLive(p, now) || !applies(p, prod)) continue;
    const r = applyPromo(p, unit, qty);
    if (r.total < unit * qty && (!best || r.total < best.total)) best = { promo: p, total: r.total, free: r.free };
  }
  return best;
}
/* offer shown on product cards (one unit) */
function productOffer(db, prod, now) {
  const unit = H(prod.price); let best = null;
  for (const p of db.promotions || []) {
    if (!isLive(p, now) || !applies(p, prod)) continue;
    const single = (p.type === 'percent' || p.type === 'amount') ? applyPromo(p, unit, 1).total : unit;
    const cand = { label: promoLabel(p), type: p.type, sale: single < unit ? S(single) : null, score: single < unit ? unit - single : 1 };
    if (!best || cand.score > best.score) best = cand;
  }
  return best ? { label: best.label, type: best.type, salePrice: best.sale } : null;
}
function checkCoupon(db, code, subtotalH, now) {
  const c = (db.coupons || []).find(x => x.code.toLowerCase() === String(code || '').trim().toLowerCase());
  if (!c) return { status: 'invalid' };
  if (c.active === false) return { status: 'inactive' };
  if (c.start && now < Date.parse(c.start)) return { status: 'not_started', code: c.code };
  if (c.end && now > Date.parse(c.end) + dayEnd) return { status: 'expired', code: c.code };
  if (c.limit > 0 && (c.used || 0) >= c.limit) return { status: 'limit', code: c.code };
  if (c.minOrder > 0 && subtotalH < H(c.minOrder)) return { status: 'min_order', code: c.code, min: +c.minOrder };
  let d = 0;
  if (c.type === 'percent') d = Math.floor(subtotalH * Math.min(100, +c.value) / 100);
  else if (c.type === 'amount') d = Math.min(subtotalH, H(c.value));
  if (c.maxDiscount > 0) d = Math.min(d, H(c.maxDiscount));
  return { status: 'ok', code: c.code, type: c.type, discountH: d, freeShipping: c.type === 'free_shipping' };
}
function priceCart(db, items, couponCode, now = Date.now()) {
  const st = db.settings || {}, merged = new Map();
  (items || []).forEach(i => {
    const id = String(i.id), q = Math.floor(+i.qty);
    if (!(q > 0)) return;
    merged.set(id, Math.min(99, (merged.get(id) || 0) + q));
  });
  const lines = []; let subtotalH = 0, baseH = 0, count = 0;
  merged.forEach((qty, id) => {
    const prod = (db.products || []).find(p => p.id === id);
    if (!prod || prod.active === false || prod.stock <= 0) { lines.push({ id, qty: 0, unavailable: true }); return; }
    let limited = false;
    if (qty > prod.stock) { qty = prod.stock; limited = true; }
    const unit = H(prod.price), base = unit * qty, bp = bestPromo(db, prod, qty, now), total = bp ? bp.total : base;
    baseH += base; subtotalH += total; count += qty;
    lines.push({ id, qty, unit: S(unit), base: S(base), total: S(total), saved: S(base - total), limited,
      promo: bp ? { id: bp.promo.id, label: promoLabel(bp.promo), type: bp.promo.type, free: bp.free } : null });
  });
  let coupon = null, couponH = 0, freeShip = false;
  if (couponCode && String(couponCode).trim()) {
    coupon = checkCoupon(db, couponCode, subtotalH, now);
    if (coupon.status === 'ok') { couponH = coupon.discountH; freeShip = coupon.freeShipping; coupon.discount = S(couponH); delete coupon.discountH; }
  }
  const afterH = subtotalH - couponH;
  let shippingH = 0;
  if (count > 0) {
    shippingH = H(st.shippingFee || 0);
    if (freeShip || (st.freeShippingOver > 0 && afterH >= H(st.freeShippingOver))) shippingH = 0;
  }
  const totalH = afterH + shippingH, rate = st.vatRate == null ? 0.15 : st.vatRate;
  const vatH = st.pricesIncludeVat === false ? Math.round(totalH * rate) : Math.round(totalH * rate / (1 + rate));
  return { lines, count, subtotal: S(subtotalH), promoDiscount: S(baseH - subtotalH), coupon, couponDiscount: S(couponH),
    shipping: S(shippingH), vat: S(vatH), total: S(totalH),
    freeShippingOver: st.freeShippingOver || 0, toFreeShipping: (count > 0 && st.freeShippingOver > 0 && !freeShip && shippingH > 0) ? S(Math.max(0, H(st.freeShippingOver) - afterH)) : 0 };
}
module.exports = { priceCart, productOffer, checkCoupon, promoLabel, isLive, H, S };
