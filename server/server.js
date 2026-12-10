'use strict';
/* Shop server: serves the app, the API, the admin panel and (in demo mode) a test payment page.
   No dependencies; Node.js 18 or newer.  Environment: PORT, DATA_DIR, ADMIN_PASSWORD, PAYMENT_PROVIDER (demo|moyasar),
   MOYASAR_SECRET_KEY, PUBLIC_URL (https address of the shop), TRUST_PROXY=1 behind a proxy. */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { priceCart, productOffer, H } = require('./pricing');
const pay = require('./payments');
const seedData = require('./seed');
const sync = require('./supabase-sync');
let __fcm = null;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const admin = require('firebase-admin');
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
    __fcm = admin;
    globalThis.__fcm = admin;
  }
} catch(e){ console.log('FCM init error', e.message); }
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const DATA = DATA_DIR;
const PUB = path.join(__dirname, '..', 'public');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function defaultDb() {
return { products: [], orders: [], customers: [], admins: [], settings: { adminPasswordHash: null, adminPasswordSalt: null, adminHash: null, secret: null }, meta: { seedVersion: 0 } };
}

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      const base = defaultDb();
      return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) }, meta: { ...base.meta, ...(parsed.meta || {}) } };
    }
  } catch (e) { console.error('DB load error', e); }
  return defaultDb();
}

sync.restore();
let db = loadDb();

if (!(db.products || []).length && !(db.categories || []).length) {
  const c = seedData.catalog();
  db.categories = c.categories;
  db.labels = c.labels;
  db.products = c.products;
  db.promotions = c.promotions;
  db.coupons = c.coupons;
  db.settings.payCash = true;
  db.settings.payVisa = true;
  db.settings.payMada = true;
  db.settings.payNetwork = true;
  console.log('Seed loaded: ' + db.products.length + ' products');
}

let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch (e) { console.error('DB save error', e); }
  setImmediate(() => { try { sync.backup(); } catch(e){} });
  }, 100);
}

function flush() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch (e) { console.error('DB flush error', e); }
   setImmediate(() => { try { sync.backup(); } catch(e){} });
}

process.on('SIGTERM', () => { flush(); process.exit(0); });
process.on('SIGINT', () => { flush(); process.exit(0); });
/* ---- admin password ---- */
const hashPw = (pw, salt) => { salt = salt || crypto.randomBytes(12).toString('hex'); return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex'); };
function checkPw(pw) { const [salt, h] = String(db.settings.adminHash || ':').split(':'); if (!salt || !h) return false; const a = Buffer.from(hashPw(pw, salt).split(':')[1], 'hex'), b = Buffer.from(h, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); }
if (!db.settings.secret) { db.settings.secret = crypto.randomBytes(32).toString('hex'); save(); }
if (process.env.ADMIN_PASSWORD) { db.settings.adminHash = hashPw(process.env.ADMIN_PASSWORD); save(); }
else if (!db.settings.adminHash) { const pw = "Admin1234"; db.settings.adminHash = hashPw(pw); save(); console.log('\n  Admin password (shown once): ' + pw + '\n  Open /admin to manage products, offers, coupons and orders.\n'); }
const sign = s => crypto.createHmac('sha256', db.settings.secret).update(s).digest('base64url');
const makeToken = () => { const p = Buffer.from(JSON.stringify({ exp: Date.now() + 12 * 36e5 })).toString('base64url'); return p + '.' + sign(p); };
function okToken(t) { const [p, s] = String(t || '').split('.'); if (!p || !s || sign(p) !== s) return false; try { return JSON.parse(Buffer.from(p, 'base64url')).exp > Date.now(); } catch (e) { return false; } }
/* Saudi IBAN: SA + 2 check digits + 20 characters, validated with the standard mod-97 test */
function ibanOk(v) {
  if (!/^SA\d{2}[0-9A-Z]{20}$/.test(v)) return false;
  const r = v.slice(4) + v.slice(0, 4); let rem = 0;
  for (const ch of r) { const d = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55); for (const x of d) rem = (rem * 10 + Number(x)) % 97; }
  return rem === 1;
}
/* ---- helpers ---- */
const rid = n => crypto.randomBytes(n).toString('base64url').replace(/[-_]/g, 'x').slice(0, n);
const str = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max);
const normPhone = (p) => String(p||'').replace(/[\s\-\(\)]/g,'');
const validPhone = (p) => { var d = String(p||'').replace(/\D/g,''); return d.length >= 7 && d.length <= 15; }
const bil = (o, max = 200) => ({ en: str(o && o.en, max), ar: str(o && o.ar, max) });
const num = (v, d = 0) => { v = Number(v); return Number.isFinite(v) ? v : d; };
// المسافة بالكيلو بين نقطتين - Haversine
function distKm(lat1, lng1, lat2, lng2) {
  var R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}
function validZone(z) {
  if (!z || typeof z !== 'object') return null;
  var lat = num(z.lat, NaN), lng = num(z.lng, NaN), r = num(z.radiusKm, NaN);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return null;
  if (!Number.isFinite(r) || r < 0.1 || r > 100) return null;
  return { lat: lat, lng: lng, radiusKm: r };
}
const hits = new Map();
function limited(ip, key, max, win) { const k = ip + key, now = Date.now(), a = (hits.get(k) || []).filter(t => now - t < win); a.push(now); hits.set(k, a); return a.length > max; }
setInterval(() => { const now = Date.now(); hits.forEach((a, k) => { if (!a.some(t => now - t < 3600e3)) hits.delete(k); }); }, 600e3).unref();
const ipOf = req => (process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress || '';
function send(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function readBody(req, limit = 2e5) { return new Promise((ok, no) => { let n = 0; const b = []; req.on('data', c => { n += c.length; if (n > limit) { no(new Error('too big')); req.destroy(); } else b.push(c); }); req.on('end', () => ok(Buffer.concat(b).toString())); req.on('error', no); }); }
const readJson = async req => { try { return JSON.parse(await readBody(req, 10e6) || '{}'); } catch (e) { throw Object.assign(new Error('bad json'), { code: 400 }); } };
const catOf = id => db.categories.find(c => c.id === id);
function pubProduct(p, now) {
  return { id: p.id, cat: p.cat, icon: p.icon || '', image: p.image || '', price: p.price, stock: p.stock, name: p.name, desc: p.desc, details: p.details || [], labels: p.labels || [], sku: p.sku || '', brand: p.brand || { en: '', ar: '' }, offer: productOffer(db, p, now) };
}
function pubOrder(o) { return { id: o.id, no: o.no, status: o.status, createdAt: o.createdAt, items: o.items, totals: o.totals, coupon: o.coupon, payment: { method: o.payment.method, status: o.payment.status, network: o.payment.network || '', last4: o.payment.last4 || '' }, customer: { name: o.customer.name, phone: o.customer.phone || '', city: o.customer.city, address: o.customer.address || '', notes: o.customer.notes || '', lat: o.customer.lat || null, lng: o.customer.lng || null, mapsUrl: o.customer.mapsUrl || '', locName: o.customer.locName || '', locLink: o.customer.locLink || o.customer.mapsUrl || '' }}; }function restock(o) { if (o.restocked) return; o.restocked = true; o.items.forEach(i => { const p = db.products.find(x => x.id === i.id); if (p) p.stock += i.qty; }); if (o.coupon) { const c = db.coupons.find(x => x.code.toLowerCase() === o.coupon.toLowerCase()); if (c && c.used > 0) c.used--; } }
function sweep() { const now = Date.now(); db.orders.forEach(o => { if (o.status === 'pending_payment' && now - o.createdAt > 60 * 60e3) { o.status = 'cancelled'; o.payment.status = 'failed'; restock(o); } }); }
setInterval(() => { sweep(); save(); }, 5 * 60e3).unref();
function markPaid(o, info) { if (o.payment.status === 'paid') return; o.payment.status = 'paid'; o.payment.network = info.network || o.payment.network; o.payment.last4 = info.last4 || ''; o.payment.paidAt = Date.now(); if (o.status === 'pending_payment') o.status = 'new'; save(); }
/* ---- store name, app icon, manifests ---- */
const escH = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = () => { const n = db.settings.storeName || {}; return str(n.en || n.ar || 'Store', 60); };
const appNameOf = () => str(db.settings.appName, 24) || nameOf();
const ICONF = path.join(DATA, 'icon.png');
const hasIcon = () => { try { return fs.existsSync(ICONF); } catch (e) { return false; } };
function manifest(admin) {
  const n = appNameOf(), ar = /[\u0600-\u06FF]/.test(n), short = Array.from(n).slice(0, 12).join(''), v = db.settings.iconVer || 0;
  const icons = admin ? [{ src: '/icons/admin-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icons/admin-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icons/admin-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
    : [{ src: '/icons/app-192.png?v=' + v, sizes: '192x192', type: 'image/png' }, { src: '/icons/app-512.png?v=' + v, sizes: '512x512', type: 'image/png' }, { src: '/icons/app-512.png?v=' + v, sizes: '512x512', type: 'image/png', purpose: 'maskable' }];
  return { id: admin ? '/admin' : '/', name: admin ? (ar ? 'إدارة ' + n : n + ' Admin') : n, short_name: admin ? (ar ? 'إدارة ' + short : short + ' Admin').slice(0, 16) : short, description: admin ? 'Store administration' : nameOf(),
    start_url: admin ? '/admin' : '/', scope: admin ? '/admin' : '/', display: 'standalone', orientation: admin ? 'any' : 'portrait', background_color: '#f4f2ed', theme_color: admin ? '#1f3a5f' : '#0f6b57', lang: ar ? 'ar' : 'en', dir: 'auto', icons };
}
function adminNameOf() { const n = appNameOf(); return /[\u0600-\u06FF]/.test(n) ? 'إدارة ' + n : n + ' Admin'; }
function inject(html) { return html.replace(/__ADMINNAME__/g, escH(adminNameOf())).replace(/__NAME__/g, escH(nameOf())).replace(/__APPNAME__/g, escH(appNameOf())).replace(/__ICONVER__/g, String(db.settings.iconVer || 0)); }
/* ---- static files ---- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://www.google.com https://*.googleapis.com https://*.gstatic.com https://*.firebaseapp.com https://*.firebaseio.com https://unpkg.com; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://firestore.googleapis.com wss://*.firebaseio.com https://www.gstatic.com; form-action 'self'; frame-ancestors 'self'; base-uri 'self';";
function serveStatic(req, res, p) {
  const hdr = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };
  if (p === '/manifest.webmanifest' || p === '/admin.webmanifest') { res.writeHead(200, Object.assign({ 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache' }, hdr)); return res.end(JSON.stringify(manifest(p === '/admin.webmanifest'))); }
if ((p === '/icons/app-192.png' || p === '/icons/app-512.png') && (db.settings.iconData || hasIcon())) { let b = null; if (db.settings.iconData) { try { b = Buffer.from(String(db.settings.iconData).split(',')[1] || '', 'base64'); } catch (e) {} } if (!b || !b.length) { try { b = fs.readFileSync(ICONF); } catch (e) {} } if (!b || !b.length) { res.writeHead(404); return res.end(); } res.writeHead(200, Object.assign({ 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' }, hdr)); return res.end(b); }  if (p === '/icons/app-192.png') p = '/icons/icon-192.png'; else if (p === '/icons/app-512.png') p = '/icons/icon-512.png';
  let rel = p === '/' ? 'index.html' : p === '/admin' ? 'admin.html' : p === '/install' ? 'install.html' : decodeURIComponent(p).replace(/^\/+/, '');
  const f = path.normalize(path.join(PUB, rel));
  if (!f.startsWith(PUB + path.sep) && f !== PUB) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(f);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
      'Cache-Control': rel.startsWith('icons/') ? 'public, max-age=86400' : 'no-cache' });
    res.end(ext === '.html' ? inject(buf.toString('utf8')) : buf);
  });
}
/* ---- demo payment page (test cards only, nothing is stored) ---- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function demoPage(o, lang, error) {
  const ar = lang === 'ar', t = (en, a) => ar ? a : en;
  return `<!doctype html><html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t('Test payment', 'دفع تجريبي')}</title>
<style>body{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f3f1ec;margin:0;padding:16px;color:#1d2b27}.c{max-width:420px;margin:auto;background:#fff;border-radius:16px;padding:18px;box-shadow:0 2px 12px #0001}
.w{background:#fff3cd;border:1px solid #e0c36a;border-radius:10px;padding:10px;font-size:13px;margin-bottom:12px}input,button{width:100%;box-sizing:border-box;padding:12px;margin:6px 0 10px;border-radius:10px;border:1px solid #ccc;font-size:16px}
button{background:#14604a;color:#fff;border:0;font-weight:600}.e{color:#b3261e;margin:6px 0}.r{display:flex;gap:8px}h2{margin:0 0 6px}small{color:#666}</style></head><body><div class="c">
<h2>${t('Pay with card', 'الدفع بالبطاقة')} (${o.payment.method === 'mada' ? 'mada' : 'Visa'})</h2><div class="w">${t('TEST MODE: this is a demo payment page. Do not enter real card details. Use 4111 1111 1111 1111 (Visa) or 4201 3201 1111 1010 (mada); 4000 0000 0000 0002 is declined.', 'وضع تجريبي: هذه صفحة دفع تجريبية. لا تُدخل بيانات بطاقة حقيقية. استخدم 4111 1111 1111 1111 (فيزا) أو 4201 3201 1111 1010 (مدى)؛ والرقم 4000 0000 0000 0002 مرفوض.')}</div>
<p><b>${t('Order', 'الطلب')} #${o.no}</b> &middot; ${o.totals.total.toFixed(2)} ${ar ? 'ر.س' : 'SAR'}</p>${error ? `<div class="e">${esc(error)}</div>` : ''}
<form method="post"><input type="hidden" name="lang" value="${ar ? 'ar' : 'en'}"><label>${t('Card number', 'رقم البطاقة')}<input name="number" inputmode="numeric" autocomplete="off" maxlength="23" placeholder="0000 0000 0000 0000"></label>
<div class="r"><label>${t('Expiry (MM/YY)', 'الانتهاء (شهر/سنة)')}<input name="exp" inputmode="numeric" maxlength="5" placeholder="12/30"></label><label>CVC<input name="cvc" inputmode="numeric" maxlength="4" placeholder="123"></label></div>
<button type="submit">${t('Pay', 'ادفع')} ${o.totals.total.toFixed(2)} ${ar ? 'ر.س' : 'SAR'}</button></form><small>${t('Card numbers are checked and discarded; only the last 4 digits are kept.', 'يتم فحص أرقام البطاقة وحذفها؛ يُحتفظ فقط بآخر 4 أرقام.')}</small></div></body></html>`;
}
/* ---- request handler ---- */
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname, ip = ipOf(req), now = Date.now();
  try {
    if (!p.startsWith('/api/') && !p.startsWith('/pay/')) return serveStatic(req, res, p);
    const host = (req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http')) + '://' + req.headers.host;
    /* ----- public API ----- */
    if (p === '/api/config' && req.method === 'GET') {
      const s = db.settings, pr = pay.cfg(db.settings), cardReady = pr.provider === 'demo' || !!pr.key;
      return send(res, 200, { currency: 'SAR', vatRate: s.vatRate, pricesIncludeVat: s.pricesIncludeVat !== false, storeName: s.storeName, appName: appNameOf(), iconVer: s.iconVer || 0, shippingFee: s.shippingFee, freeShippingOver: s.freeShippingOver,deliveryZone: validZone(s.deliveryZone) || null,
        pay: { cash: !!s.payCash, visa: !!s.payVisa && cardReady, mada: !!s.payMada && cardReady, network: !!s.payNetwork }, provider: pr.provider });
    }
    if (p === '/api/products' && req.method === 'GET') {
  sweep();
  const cats = db.categories.map((c, i) => [c, i]).sort((a, b) => (a[0].sort || 0) - (b[0].sort || 0) || a[1] - b[1]).map(x => x[0]);
  const all = db.products.filter(x => x.active !== false).map(x => pubProduct(x, now));
  const page = parseInt(u.searchParams.get('page') || '0', 10);
  if (!page) return send(res, 200, { categories: cats, labels: db.labels, products: all });
  const limit = Math.min(50, Math.max(1, parseInt(u.searchParams.get('limit') || '20', 10) || 20));
  const q = (u.searchParams.get('q') || '').toLowerCase().trim();
  const cat = u.searchParams.get('cat') || '';
  let list = all;
  if (cat) list = list.filter(x => x.cat === cat);
  if (q) list = list.filter(x => ((x.name && (x.name.ar || '')) + ' ' + (x.name && (x.name.en || ''))).toLowerCase().includes(q));
  const start = (page - 1) * limit;
  const items = list.slice(start, start + limit);
  return send(res, 200, { categories: cats, labels: db.labels, products: items, total: list.length, page, limit, hasMore: start + items.length < list.length });
}
    if (p === '/api/cart/price' && req.method === 'POST') {
      if (limited(ip, 'price', 120, 60e3)) return send(res, 429, { error: 'rate' });
      const b = await readJson(req);
      return send(res, 200, priceCart(db, Array.isArray(b.items) ? b.items.slice(0, 60) : [], b.coupon, now));
    }
  if (p === '/api/customer/coupons' && req.method === 'GET') {
  const phone = normPhone(u.searchParams.get('phone') || '');
  const email = String(u.searchParams.get('email')||'').toLowerCase().trim();
  const now2 = Date.now();
  const list = db.coupons.filter(c => {
    if (c.active === false) return false;
    if (c.start && new Date(c.start).getTime() > now2) return false;
    if (c.end && new Date(c.end).getTime() < now2) return false;
    if (c.limit && (c.used||0) >= c.limit) return false;
    if (c.audience === 'specific') {
      if (c.assignedPhone && c.assignedPhone !== phone) return false;
      if (!c.assignedPhone && c.assignedEmail && c.assignedEmail !== email) return false;
      if (!c.assignedPhone && !c.assignedEmail) return false;
    }
    return true;
  });
  return send(res, 200, { coupons: list });
}
     if (p === '/api/customer/register' && req.method === 'POST') {
  const b = await readJson(req);
  const phone = normPhone(b.phone);
if (!validPhone(phone)) return send(res, 400, { error: 'phone' });
  if (str(b.name, 80).length < 2) return send(res, 400, { error: 'name' });
  if (str(b.password, 50).length < 4) return send(res, 400, { error: 'password' });
  if (db.customers.find(x => x.phone === phone)) return send(res, 409, { error: 'exists' });
const c = { id: rid(14), name: str(b.name, 80), phone, email: str(b.email, 120), password: str(b.password, 50), city: str(b.city, 60), address: str(b.address, 300), notes: str(b.notes, 300), lat: b.lat || null, lng: b.lng || null, mapsUrl: str(b.mapsUrl, 300), locations: Array.isArray(b.locations) ? b.locations.slice(0,10) : (b.lat ? [{name: 'موقعي', lat: b.lat, lng: b.lng}] : []), createdAt: now };
       db.customers.push(c); save(db);
 return send(200, {ok:true, customer: {id: c.id, name: c.name, phone: c.phone, email: c.email, city: c.city, address: c.address, notes: c.notes, lat: c.lat, lng: c.lng, mapsUrl: c.mapsUrl, locations: c.locations || []}});
}
if (p === '/api/customer/login' && req.method === 'POST') {
  const b = await readJson(req);
 const phone = normPhone(b.phone || '');
const email = str(b.email, 120).toLowerCase();
const c = db.customers.find(x => x.password === str(b.password, 50) && ((phone && x.phone === phone) || (email && (x.email || '').toLowerCase() === email)));
  if (!c) return send(res, 401, { error: 'login' });
 return send(res, 200, {ok:true, customer: {id: c.id, name: c.name, phone: c.phone, email: c.email, city: c.city, address: c.address, notes: c.notes, lat: c.lat, lng: c.lng, mapsUrl: c.mapsUrl, locations: c.locations || []}});
}
if (p === '/api/customer/update' && req.method === 'POST') {
  const b = await readJson(req);
  const c = db.customers.find(x => x.password === str(b.password, 50) && ((b.phone && x.phone === normPhone(b.phone)) || (b.email && (x.email||'').toLowerCase() === str(b.email,120).toLowerCase())));
  if (!c) return send(res, 401, { error: 'login' });
c.name = str(b.name, 80) || c.name; c.phone = str(b.phone, 20) || c.phone; c.email = str(b.email, 120) || c.email; if(b.password) c.password = str(b.password, 50); c.city = str(b.city, 60); c.address = str(b.address, 300); c.notes = str(b.notes, 300); c.lat = b.lat || null; c.lng = b.lng || null; c.mapsUrl = str(b.mapsUrl, 300); if(Array.isArray(b.locations)) c.locations = b.locations.slice(0,10);  save(db);
return send(res, 200, { ok: true, customer: { id: c.id, name: c.name, phone: c.phone, email: c.email, city: c.city, address: c.address, notes: c.notes, lat: c.lat, lng: c.lng, mapsUrl: c.mapsUrl, locations: c.locations || [] }});
}
     if (p === '/api/orders' && req.method === 'POST') {
      if (limited(ip, 'order', 12, 10 * 60e3)) return send(res, 429, { error: 'rate' });
      const b = await readJson(req), s = db.settings, c = b.customer || {}, method = str(b.payment, 10);
     const phone = normPhone(c.phone);
     if (!validPhone(phone)) return send(res, 400, { error: 'phone' });
      if (str(c.name, 80).length < 2) return send(res, 400, { error: 'name' });
     if (str(c.city, 60).length < 2) return send(res, 400, { error: 'city' });
      if (str(c.address, 300).length < 4) return send(res, 400, { error: 'address' });
        var zone = validZone(s.deliveryZone);
var cLat = num(c.lat, NaN), cLng = num(c.lng, NaN);
if (zone && Number.isFinite(cLat) && Number.isFinite(cLng)) {
  var d = distKm(zone.lat, zone.lng, cLat, cLng);
  if (d > zone.radiusKm) return send(res, 400, { error: 'out_of_zone', distanceKm: Math.round(d * 10) / 10, radiusKm: zone.radiusKm });
}
       if (!['cash', 'visa', 'mada', 'network'].includes(method) || !s['pay' + method[0].toUpperCase() + method.slice(1)]) return send(res, 400, { error: 'payment' });      const priced = priceCart(db, Array.isArray(b.items) ? b.items.slice(0, 60) : [], b.coupon, now);
      if (!priced.lines.length || priced.lines.some(l => l.unavailable || l.limited)) return send(res, 409, { error: 'stock', priced });
      if (priced.coupon && priced.coupon.status !== 'ok') return send(res, 409, { error: 'coupon', priced });
      const items = priced.lines.map(l => { const pr = db.products.find(x => x.id === l.id); return { id: l.id, name: pr.name, qty: l.qty, unit: l.unit, total: l.total, saved: l.saved, promo: l.promo ? l.promo.label : null, free: l.promo ? l.promo.free : 0 }; });
      const order = { id: rid(14), no: ++s.orderCounter, createdAt: now, lang: b.lang === 'ar' ? 'ar' : 'en', items, coupon: priced.coupon ? priced.coupon.code : '',
        totals: { subtotal: priced.subtotal, promoDiscount: priced.promoDiscount, couponDiscount: priced.couponDiscount, shipping: priced.shipping, vat: priced.vat, total: priced.total },
customer: { name: str(c.name, 80), phone, city: str(c.city, 60), address: str(c.address, 300), notes: str(c.notes, 300), lat: b.lat || c.lat || null, lng: b.lng || c.lng || null, mapsUrl: str(b.mapsUrl || b.locLink || c.mapsUrl || c.locLink || c.location || '', 300), locName: str(b.locName || c.locName || '', 80), locLink: str(b.locLink || b.mapsUrl || c.locLink || c.mapsUrl || '', 300) }, 
  customerToken: str(b.customerFcmToken || b.fcmToken || '', 500),                   
payment: { method, status: (method === 'cash' || method === 'network') ? 'pending' : 'awaiting', provider: '', network: '', last4: '', ref: '', paidAt: null }};      items.forEach(i => { db.products.find(x => x.id === i.id).stock -= i.qty; });
      if (order.coupon) { const cp = db.coupons.find(x => x.code.toLowerCase() === order.coupon.toLowerCase()); if (cp) cp.used = (cp.used || 0) + 1; }
      db.orders.push(order);
      let payInfo = { type: 'none' };
     if (method !== 'cash' && method !== 'network') {
  try { const r = await pay.createCardPayment(order, host, db.settings); order.payment.provider = r.provider; order.payment.ref = r.ref; payInfo = { type: 'redirect', url: r.url }; }
        catch (e) { console.error('payment create failed:', e.message); order.status = 'cancelled'; order.payment.status = 'failed'; restock(order); save(); return send(res, 502, { error: 'gateway' }); }
      }
      save();
       try {
  if (globalThis.__fcm) {
    const snap = await globalThis.__fcm.firestore().collection('adminTokens').get();
    const tokens = snap.docs.map(d => d.data().token).filter(Boolean);
    if (tokens.length) {
      await globalThis.__fcm.messaging().sendEachForMulticast({
        tokens,
         data: { url: '/admin' },
        notification: { title: 'أوردر جديد 🔥', body: 'أوردر #' + order.no + ' من ' + (order.customer?.name || '') },
        webpush: { notification: { icon: '/icon-192.png' }, fcm_options: { link: '/admin' } }
      });
    }
  }
} catch(e){ console.log('FCM error', e.message); }
      return send(res, 200, { order: pubOrder(order), pay: payInfo });
    }
    let m = /^\/api\/orders\/([\w-]+)$/.exec(p);
    if (m && req.method === 'GET') {
      sweep(); const o = db.orders.find(x => x.id === m[1]);
      if (!o) return send(res, 404, { error: 'notfound' });
      if (o.payment.method !== 'cash' && o.payment.status === 'awaiting' && o.payment.provider === 'moyasar') {
        try { const v = await pay.verifyMoyasar(o, db.settings); if (v.paid) markPaid(o, v); } catch (e) {}
      }
      return send(res, 200, { order: pubOrder(o), payUrl: o.status === 'pending_payment' && o.payment.provider === 'demo' ? '/pay/demo/' + o.id : '' });
    }
    /* ----- payments ----- */
    m = /^\/pay\/demo\/([\w-]+)$/.exec(p);
    if (m) {
      const o = db.orders.find(x => x.id === m[1]);
      if (!o || o.payment.provider !== 'demo' || o.status !== 'pending_payment') { res.writeHead(302, { Location: '/#/order/' + (o ? o.id : '') }); return res.end(); }
      if (req.method === 'GET') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" }); return res.end(demoPage(o, u.searchParams.get('lang'))); }
      if (limited(ip, 'demopay', 20, 10 * 60e3)) { res.writeHead(429); return res.end('Too many attempts'); }
      const f = new URLSearchParams(await readBody(req, 5000)), lang = f.get('lang') === 'ar' ? 'ar' : 'en', num2 = String(f.get('number') || '').replace(/\D/g, '');
      const net = pay.DEMO.visa.includes(num2) ? 'visa' : pay.DEMO.mada.includes(num2) ? 'mada' : pay.DEMO.decline.includes(num2) ? 'decline' : '';
      const fail = msg => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'" }); res.end(demoPage(o, lang, msg)); };
      if (!net) return fail(lang === 'ar' ? 'هذه الصفحة التجريبية تقبل أرقام الاختبار فقط.' : 'This demo page only accepts the test card numbers shown above.');
      if (net === 'decline') { o.payment.status = 'awaiting'; return fail(lang === 'ar' ? 'تم رفض البطاقة.' : 'The card was declined.'); }
      if (net !== o.payment.method) return fail(lang === 'ar' ? 'رقم البطاقة لا يطابق وسيلة الدفع المختارة (' + (o.payment.method === 'mada' ? 'مدى' : 'فيزا') + ').' : 'This card does not match the selected payment method (' + (o.payment.method === 'mada' ? 'mada' : 'Visa') + ').');
      markPaid(o, { network: net, last4: num2.slice(-4) });
      res.writeHead(302, { Location: '/#/order/' + o.id }); return res.end();
    }
    if (p === '/api/pay/moyasar/return' && req.method === 'GET') {
      const o = db.orders.find(x => x.id === u.searchParams.get('order'));
      if (o && o.payment.provider === 'moyasar') { try { const v = await pay.verifyMoyasar(o, db.settings); if (v.paid) markPaid(o, v); } catch (e) {} }
      res.writeHead(302, { Location: '/#/order/' + (o ? o.id : '') }); return res.end();
    }
    if (p === '/api/pay/moyasar/webhook' && req.method === 'POST') {
      let body = {}; try { body = JSON.parse(await readBody(req, 50000) || '{}'); } catch (e) {}
      const meta = (body.data && body.data.metadata) || {}, o = db.orders.find(x => x.id === (meta.order_id || ''));
      if (o && o.payment.provider === 'moyasar') { try { const v = await pay.verifyMoyasar(o, db.settings); if (v.paid) markPaid(o, v); } catch (e) {} }   // never trust the body: ask Moyasar
      return send(res, 200, { ok: true });
    }
    /* ----- admin API ----- */
    if (p === '/api/admin/login' && req.method === 'POST') {
      if (limited(ip, 'login', 8, 10 * 60e3)) return send(res, 429, { error: 'rate' });
      const b = await readJson(req); if (!checkPw(String(b.password || ''))) return send(res, 401, { error: 'denied' });
      return send(res, 200, { token: makeToken() });
    }
    if (p.startsWith('/api/admin/')) {
      const tok = (/^Bearer (.+)$/.exec(req.headers.authorization || '') || [])[1];
      if (!okToken(tok)) return send(res, 401, { error: 'denied' });
      const parts = p.split('/').slice(3), coll = parts[0], id = parts[1] ? decodeURIComponent(parts[1]) : '';
      if (coll === 'stats' && req.method === 'GET') {
        const paid = db.orders.filter(o => o.status !== 'cancelled' && o.payment?.status !== 'failed');
        return send(res, 200, { orders: db.orders.length, newOrders: db.orders.filter(o => o?.status === 'new').length, revenue: Math.round(paid.reduce((a, o) => a + (o.totals?.total || 0), 0) * 100) / 100, products: db.products.length, lowStock: db.products.filter(x => x.stock <= 5).length });
      }
      if (coll === 'settings') {
        const pc = pay.cfg(db.settings);
        if (req.method === 'GET') { const { secret, adminHash, moyasarKey, ...rest } = db.settings; return send(res, 200, Object.assign(rest, { provider: pc.provider, providerFromEnv: !!process.env.PAYMENT_PROVIDER, moyasarKeySet: !!pc.key, moyasarKeyHint: pc.key ? pc.key.slice(0, 8) + '…' + pc.key.slice(-4) : '', keyFromEnv: !!process.env.MOYASAR_SECRET_KEY, hasIcon: hasIcon() })); }
        const b = await readJson(req), s = db.settings;
        s.storeName = bil(b.storeName, 60); s.appName = str(b.appName, 24); s.shippingFee = Math.max(0, num(b.shippingFee));
        if (b.deliveryZone !== undefined) {
  var z = validZone(b.deliveryZone);
  if (b.deliveryZone && !z) return send(res, 400, { error: 'zone' });
  s.deliveryZone = z;
}
         s.freeShippingOver = Math.max(0, num(b.freeShippingOver)); s.payCash = !!b.payCash; s.payVisa = !!b.payVisa; s.payMada = !!b.payMada; s.payNetwork = !!b.payNetwork;
        if (b.paymentProvider !== undefined) { if (!['', 'demo', 'moyasar'].includes(b.paymentProvider)) return send(res, 400, { error: 'provider' }); s.paymentProvider = b.paymentProvider; }
        if (b.clearMoyasarKey) s.moyasarKey = '';
        if (b.moyasarKey) { if (!/^sk_(test|live)_[A-Za-z0-9]{10,}$/.test(String(b.moyasarKey).trim())) return send(res, 400, { error: 'key' }); s.moyasarKey = String(b.moyasarKey).trim(); }
        if (b.bank) {
          const iban = String(b.bank.iban || '').replace(/\s+/g, '').toUpperCase();
          if (iban && !ibanOk(iban)) return send(res, 400, { error: 'iban' });
          const sw = String(b.bank.swift || '').replace(/\s+/g, '').toUpperCase();
          if (sw && !/^[A-Z0-9]{8,11}$/.test(sw)) return send(res, 400, { error: 'swift' });
          s.bank = { holder: str(b.bank.holder, 80), bankName: str(b.bank.bankName, 60), iban, swift: sw, notes: str(b.bank.notes, 200) };
        }
        if (b.newPassword) { if (String(b.newPassword).length < 8) return send(res, 400, { error: 'password' }); s.adminHash = hashPw(String(b.newPassword)); }
        save(); return send(res, 200, { ok: true });
      }
      if (coll === 'icon') {
  if (req.method === 'DELETE') { try { fs.unlinkSync(ICONF); } catch (e) {} delete db.settings.iconData; db.settings.iconVer = Date.now(); save(); return send(res, 200, { ok: true }); }
  if (req.method === 'POST') {
    const b = await readJson(req).catch(() => ({})), m = /^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(String(b.data || '').replace(/\s/g, ''));
    if (!m) return send(res, 400, { error: 'png' });
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 10e6 || buf.length < 100) return send(res, 400, { error: 'png' });
    try { fs.writeFileSync(ICONF, buf); } catch (e) {}
    db.settings.iconData = b.data; db.settings.iconVer = Date.now(); save(); return send(res, 200, { ok: true, size: buf.length });
  }
}
      if (coll === 'reset-catalog' && req.method === 'POST') {
        const c = seedData.catalog(); db.categories = c.categories; db.labels = c.labels; db.products = c.products; db.promotions = c.promotions; db.coupons = c.coupons; save(); return send(res, 200, { ok: true });
      }
      if (coll === 'orders') {
        if (req.method === 'GET' && !id) return send(res, 200, { orders: db.orders.slice().reverse().slice(0, 300) });
        if (req.method === 'PATCH' && id) {
          const o = db.orders.find(x => x.id === id); if (!o) return send(res, 404, { error: 'notfound' });
          const b = await readJson(req);
          if (b.status) {
            if (!['pending_payment', 'new', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(b.status)) return send(res, 400, { error: 'status' });
            if (b.status === 'cancelled' && o.status !== 'cancelled') { restock(o); if (o.payment.status !== 'paid') o.payment.status = 'failed'; }
            if (b.status !== 'cancelled' && o.status === 'cancelled') return send(res, 400, { error: 'cancelled' });
            if (b.status === 'delivered' && o.payment.method === 'cash') { o.payment.status = 'paid'; o.payment.paidAt = now; }
            o.status = b.status;
             // --- إشعار الكاستومر ---
try {
  const msgs = {
    pending_payment: 'طلبك بانتظار الدفع',
    new: 'تم الاستلام من قبل المتجر',
    confirmed: 'تم التأكيد من قبل المتجر',
    shipped: 'طلبك في الطريق',
    delivered: 'تم التسليم بنجاح - شكراً لك',
    cancelled: 'تم إلغاء طلبك',
   canceled: 'تم إلغاء طلبك',
  };
  const msg = msgs[b.status];
  if (msg && o.customerToken && globalThis.__fcm) {
    const { messaging } = globalThis.__fcm;
    await messaging().send({
      token: o.customerToken,
      data: { url: '/#/orders' }, 
      notification: { title: 'طلبك رقم #' + o.no, body: msg + ' - طلبك رقم #' + o.no },
      webpush: { notification: { icon: '/icon-192.png', sound: '/notification.mp3' }, fcm_options: { link: '/#/orders' } }
    });
  }
} catch(e) { console.log('customer notify fail', e.message); }
          }
          if (b.paymentStatus && ['pending', 'awaiting', 'paid', 'failed', 'refunded'].includes(b.paymentStatus)) o.payment.status = b.paymentStatus;
          save(); return send(res, 200, { order: o });
        }
      }
      const arr = { products: db.products, promotions: db.promotions, coupons: db.coupons, categories: db.categories, labels: db.labels }[coll];
      if (arr) {
        const key = coll === 'coupons' ? 'code' : 'id';
        if (req.method === 'GET') return send(res, 200, { items: arr });
        if (req.method === 'DELETE' && id) { const i = arr.findIndex(x => x[key] === id); if (i < 0) return send(res, 404, { error: 'notfound' }); arr.splice(i, 1);
          if (coll === 'categories') { db.products.forEach(p => { if (p.cat === id) p.cat = ''; }); db.promotions.forEach(p => { p.categoryIds = (p.categoryIds || []).filter(x => x !== id); }); }
          if (coll === 'labels') db.products.forEach(p => { p.labels = (p.labels || []).filter(x => x !== id); });
          save(); return send(res, 200, { ok: true }); }
        if ((req.method === 'POST' || req.method === 'PUT')) {
          const b = await readJson(req), v = clean(coll, b);
          if (v.error) return send(res, 400, { error: v.error });
          const old = arr.findIndex(x => x[key] === v.item[key]);
          if (req.method === 'POST' && old >= 0) return send(res, 409, { error: 'exists' });
          if (old >= 0) { v.item = Object.assign({}, arr[old], v.item); arr[old] = v.item; } else { if (coll === 'coupons' && v.item.used == null) v.item.used = 0; arr.push(v.item); }
          save(); return send(res, 200, { item: v.item });
        }
      }
      return send(res, 404, { error: 'notfound' });
    }
    return send(res, 404, { error: 'notfound' });
  } catch (e) {
    if (e && e.code === 400) return send(res, 400, { error: 'bad request' });
    console.error(e); try { send(res, 500, { error: 'server' }); } catch (_) {}
  }
});
/* validate admin input */
function clean(coll, b) {
  const slug = v => str(v, 40).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  const date = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '';
  if (coll === 'products') {
    const name = bil(b.name, 120); if (!name.en && !name.ar) return { error: 'name' }; if (!(num(b.price, -1) >= 0)) return { error: 'price' };
    const id = slug(b.id) || ('p-' + rid(6).toLowerCase());
    return { item: { id, cat: str(b.cat, 40), icon: str(b.icon, 8),image: /^(https:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/.test(String(b.image || '')) ? str(b.image, 2000000) : '', price: Math.round(num(b.price) * 100) / 100, stock: Math.max(0, Math.floor(num(b.stock))), sku: str(b.sku, 40), brand: bil(b.brand, 60),
      name, desc: bil(b.desc, 1500), labels: (Array.isArray(b.labels) ? b.labels : []).map(x => str(x, 40)).filter(x => db.labels.some(l => l.id === x)).slice(0, 12), details: (Array.isArray(b.details) ? b.details : []).slice(0, 20).map(d => ({ k: bil(d.k, 60), v: bil(d.v, 120) })).filter(d => d.k.en || d.k.ar), active: b.active !== false, createdAt: Date.now() } };
  }
  if (coll === 'categories') { const name = bil(b.name, 60); const id = slug(b.id) || slug(name.en) || ('c-' + rid(4).toLowerCase()); if (!name.en && !name.ar) return { error: 'name' }; return { item: { id, name, icon: str(b.icon, 8), sort: Number.isFinite(Number(b.sort)) && String(b.sort) !== '' ? Number(b.sort) : db.categories.length + 1 } }; }
  if (coll === 'labels') { const name = bil(b.name, 40); const id = slug(b.id) || slug(name.en) || ('l-' + rid(4).toLowerCase()); if (!name.en && !name.ar) return { error: 'name' }; const colors = ['green', 'blue', 'pink', 'amber', 'purple', 'gray']; return { item: { id, name, icon: str(b.icon, 8), color: colors.includes(b.color) ? b.color : 'gray' } }; }
  if (coll === 'promotions') {
    if (!['percent', 'amount', 'bogo', 'bundle'].includes(b.type)) return { error: 'type' };
    const it = { id: slug(b.id) || ('o-' + rid(6).toLowerCase()), type: b.type, active: b.active !== false, start: date(b.start), end: date(b.end), label: bil(b.label, 80),
      productIds: (Array.isArray(b.productIds) ? b.productIds : []).map(x => str(x, 40)).filter(Boolean).slice(0, 200), categoryIds: (Array.isArray(b.categoryIds) ? b.categoryIds : []).map(x => str(x, 40)).filter(Boolean).slice(0, 50) };
    if (!it.productIds.length && !it.categoryIds.length) return { error: 'target' };
    if (b.type === 'percent') { it.value = num(b.value); if (!(it.value > 0 && it.value <= 100)) return { error: 'value' }; }
    if (b.type === 'amount') { it.value = num(b.value); if (!(it.value > 0)) return { error: 'value' }; }
    if (b.type === 'bogo') { it.buy = Math.max(1, Math.floor(num(b.buy, 1))); it.get = Math.max(1, Math.floor(num(b.get, 1))); }
    if (b.type === 'bundle') { it.bundleQty = Math.floor(num(b.bundleQty)); it.bundlePrice = num(b.bundlePrice, -1); if (it.bundleQty < 2 || !(it.bundlePrice >= 0)) return { error: 'value' }; }
    return { item: it };
  }
  if (coll === 'coupons') {
    const code = str(b.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, ''); if (!code) return { error: 'code' };
    if (!['percent', 'amount', 'free_shipping'].includes(b.type)) return { error: 'type' };
    const it = { code, type: b.type, value: num(b.value), minOrder: Math.max(0, num(b.minOrder)), maxDiscount: Math.max(0, num(b.maxDiscount)), limit: Math.max(0, Math.floor(num(b.limit))), active: b.active !== false, start: date(b.start), end: date(b.end) };
    if (b.used !== undefined) it.used = Math.max(0, Math.floor(num(b.used)));
    if (b.type === 'percent' && !(it.value > 0 && it.value <= 100)) return { error: 'value' };
    if (b.type === 'amount' && !(it.value > 0)) return { error: 'value' };
          // جديد: كوبوناتي - لمين الكوبون؟
it.audience = b.audience === 'specific' ? 'specific' : 'all';
it.assignedPhone = it.audience === 'specific' ? String(b.assignedPhone||'').replace(/\D/g,'').slice(-10) : '';
it.assignedEmail = it.audience === 'specific' ? String(b.assignedEmail||'').toLowerCase().trim() : '';
    return { item: it };
  }
  return { error: 'type' };
}
if (pay.cfg(db.settings).provider === 'demo') console.log('  NOTE: payments are in DEMO mode (test cards only, no real money). For a real store set PAYMENT_PROVIDER=moyasar and MOYASAR_SECRET_KEY.');
server.listen(PORT, () => console.log('Shop running on http://localhost:' + PORT + '  (payments: ' + pay.cfg(db.settings).provider + ', data: ' + DATA + ')'));
