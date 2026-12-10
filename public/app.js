// --- توكن الكاستومر للإشعارات ---
(function(){
  const firebaseConfig = {
    apiKey: "AIzaSyDq9B1nSUxcekFvpjWPjDBowKgRanlsnLc",
    authDomain: "my-pharmacy-app-52bc0.firebaseapp.com",
    projectId: "my-pharmacy-app-52bc0",
    storageBucket: "my-pharmacy-app-52bc0.firebasestorage.app",
    messagingSenderId: "39307299662",
    appId: "1:39307299662:web:176172da551dfdc407ac1f",
    measurementId: "G-5KQ5P9B7Q1"
  };
  const VAPID_KEY = "BJ4du-hPsv9GsvzOdU52j66bNwWsECAqN3Tr4dIzFQaGsGj9k9dCosjPpMqNSiiEPnLuHl3oxuGUDpQ613loVsk";
  function loadScript(src){ return new Promise(r=>{ const s=document.createElement('script'); s.src=src; s.onload=r; document.head.appendChild(s); }); }
  async function initCustomerToken(){
    try{
      if (!('Notification' in window)) return;
      if (Notification.permission === 'denied') return;
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return;
      await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      const messaging = firebase.messaging();
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
await navigator.serviceWorker.ready;
const token = await messaging.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });      if (token) localStorage.setItem('customerFcmToken', token);
}catch(e){ console.log('فشل الإشعارات: ' + e.message); } }
window.addEventListener('load', async () => {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.ready;
    }
    initCustomerToken();
  }); })();
/* Store app: browse, favourites, cart with offers and coupons, checkout (cash / Visa / mada), English and Arabic. */
(function () {
'use strict';
var TX = {
 en: { choose: 'Choose your language', home: 'Home', favs: 'Favorites', cart: 'Cart', orders: 'Orders',account: 'Account', search: 'Search products', all: 'All', offers: 'Special offers', add: 'Add to cart', addedT: 'Added to cart',
  viewCart: 'View cart', items: 'items', out: 'Out of stock', only: 'Only {0} left', desc: 'Description', details: 'Details', brand: 'Brand', qty: 'Quantity', nofav: 'No favorites yet. Tap the heart on any product to save it for later.', toCart: 'Add to cart',
  remove: 'Remove', emptyCart: 'Your cart is empty', start: 'Start shopping', coupon: 'Discount coupon', couponPh: 'Enter coupon code', apply: 'Apply',myCoupons: 'My Coupons', useCoupon: 'Use', couponApplied: 'Coupon applied', noCoupons: 'No coupons for you yet.', seeCoupons: 'See my coupons', loginToSee: 'Log in to see your coupons.', change: 'Remove coupon',
  c_ok: 'Coupon applied: you save SAR {0}', c_ok_ship: 'Coupon applied: free delivery', c_invalid: 'This coupon code is not valid.', c_inactive: 'This coupon is not active.', c_expired: 'This coupon has expired.', c_not_started: 'This coupon is not active yet.', c_limit: 'This coupon has reached its usage limit.', c_min_order: 'Add items to reach the minimum order of SAR {0} for this coupon.',
  subtotal: 'Subtotal', offerDisc: 'Offers discount', couponDisc: 'Coupon discount', delivery: 'Delivery', free: 'Free', vat: 'VAT included ({0})', total: 'Total', checkout: 'Checkout', freeAt: 'Add SAR {0} more for free delivery',
  yourDetails: 'Your details', name: 'Full name', phone: 'Mobile number', city: 'City', address: 'Address', notes: 'Notes (optional)', payMethod: 'Payment method',
  cash: 'Cash on delivery', cashD: 'Pay cash when you receive your order', visa: 'Visa card', visaD: 'Pay securely online with Visa', mada: 'Mada card', madaD: 'Pay securely online with mada',network: 'Network on delivery', networkD: 'Pay with network when you receive your order',
  place: 'Place order', placing: 'Please wait…', payNow: 'Pay now', orderNo: 'Order #{0}', thanks: 'Thank you! Your order has been placed.', waitPay: 'Your order is waiting for payment.', paidOk: 'Payment received.', cont: 'Continue shopping', myOrders: 'My orders', noOrders: 'No orders yet',
  st_pending_payment: 'Waiting for payment', st_new: 'Received', st_confirmed: 'Confirmed', st_shipped: 'On the way', st_delivered: 'Delivered', st_cancelled: 'Cancelled',
  ps_pending: 'Pay on delivery', ps_awaiting: 'Awaiting payment', ps_paid: 'Paid', ps_failed: 'Payment failed', ps_refunded: 'Refunded', payment: 'Payment', status: 'Status',
  e_name: 'Please enter your full name.', e_phone: 'Enter a valid mobile number .', e_city: 'Please enter your city.', e_address: 'Please enter your delivery address.', noDelivery: 'No delivery to this area', e_payment: 'Choose a payment method.',
  stockFix: 'Some items changed in stock. We updated your cart, please review it.', couponFix: 'The coupon is no longer valid. Please review your cart.', netErr: 'Could not reach the server. Check your connection and try again.', gwErr: 'The payment service is not available right now. Please try again or choose cash.',
  offline: 'You are offline: showing saved products. Ordering needs internet.', testMode: 'Test mode: card payments are simulated. No real money is taken.', free1: '{0} free', cur: 'SAR', back: 'Back', lang: 'العربية', tryAgain: 'Try again', refresh: 'Refresh', lowStockNote: 'Low stock', date: 'Date', shipTo: 'Delivery to', labelsT: 'Features', installT: 'Install our app', installD: 'One tap to add it to your home screen', install: 'Install', installIOS: 'To install: tap the Share button, then “Add to Home Screen”.', installedOk: 'App installed ✔' },
 ar: { choose: 'اختر لغتك', home: 'الرئيسية', favs: 'المفضلة', cart: 'السلة', orders: 'طلباتي',account: 'حسابي', search: 'ابحث عن منتج', all: 'الكل', offers: 'عروض خاصة', add: 'أضف إلى السلة', addedT: 'تمت الإضافة إلى السلة',
  viewCart: 'عرض السلة', items: 'منتجات', out: 'نفد المخزون', only: 'متبقي {0} فقط', desc: 'الوصف', details: 'التفاصيل', brand: 'العلامة التجارية', qty: 'الكمية', nofav: 'لا توجد منتجات مفضلة بعد. اضغط على القلب في أي منتج لحفظه لوقت لاحق.', toCart: 'أضف إلى السلة',
  remove: 'حذف', emptyCart: 'سلتك فارغة', start: 'ابدأ التسوق', coupon: 'كوبون الخصم', couponPh: 'أدخل رمز الكوبون', apply: 'تطبيق',myCoupons: 'كوبوناتي', useCoupon: 'استخدام', couponApplied: 'تم تطبيق الكوبون', noCoupons: 'مفيش كوبونات ليك دلوقتي.', seeCoupons: 'شوف كوبوناتي', loginToSee: 'سجل دخول عشان تشوف كوبوناتك.', change: 'إزالة الكوبون',
  c_ok: 'تم تطبيق الكوبون: وفّرت {0} ر.س', c_ok_ship: 'تم تطبيق الكوبون: توصيل مجاني', c_invalid: 'رمز الكوبون غير صحيح.', c_inactive: 'هذا الكوبون غير مفعّل.', c_expired: 'انتهت صلاحية هذا الكوبون.', c_not_started: 'هذا الكوبون لم يبدأ بعد.', c_limit: 'تم استخدام هذا الكوبون بالحد الأقصى.', c_min_order: 'أضف منتجات للوصول إلى الحد الأدنى للطلب ({0} ر.س) لهذا الكوبون.',
  subtotal: 'المجموع الفرعي', offerDisc: 'خصم العروض', couponDisc: 'خصم الكوبون', delivery: 'التوصيل', free: 'مجاني', vat: 'شامل ضريبة القيمة المضافة ({0})', total: 'الإجمالي', checkout: 'إتمام الشراء', freeAt: 'أضف {0} ر.س للحصول على توصيل مجاني',
  yourDetails: 'بياناتك', name: 'الاسم الكامل', phone: 'رقم الجوال', city: 'المدينة', address: 'العنوان', notes: 'ملاحظات (اختياري)', payMethod: 'طريقة الدفع',
  cash: 'الدفع عند الاستلام', cashD: 'ادفع نقدًا عند استلام طلبك', visa: 'بطاقة فيزا', visaD: 'ادفع بأمان عبر الإنترنت ببطاقة فيزا', mada: 'بطاقة مدى', madaD: 'ادفع بأمان عبر الإنترنت ببطاقة مدى',network: 'شبكة عند التسليم', networkD: 'ادفع بالشبكة عند استلام طلبك',
  place: 'تأكيد الطلب', placing: 'يرجى الانتظار…', payNow: 'ادفع الآن', orderNo: 'طلب رقم {0}', thanks: 'شكرًا لك! تم تسجيل طلبك.', waitPay: 'طلبك بانتظار الدفع.', paidOk: 'تم استلام الدفع.', cont: 'متابعة التسوق', myOrders: 'طلباتي', noOrders: 'لا توجد طلبات بعد',
  st_pending_payment: 'بانتظار الدفع', st_new: 'تم الاستلام', st_confirmed: 'تم التأكيد', st_shipped: 'في الطريق', st_delivered: 'تم التسليم', st_cancelled: 'ملغي',
  ps_pending: 'الدفع عند التسليم', ps_awaiting: 'بانتظار الدفع', ps_paid: 'مدفوع', ps_failed: 'فشل الدفع', ps_refunded: 'تم الاسترداد', payment: 'الدفع', status: 'الحالة',
  e_name: 'يرجى إدخال الاسم الكامل.', e_phone:'أدخل رقم جوال صحيح.', e_city: 'يرجى إدخال المدينة.', e_address: 'يرجى إدخال عنوان التوصيل.', noDelivery: 'لا يوجد توصيل لهذه المنطقة', e_payment: 'اختر طريقة الدفع.',
  stockFix: 'تغيّر مخزون بعض المنتجات. قمنا بتحديث سلتك، يرجى مراجعتها.', couponFix: 'الكوبون لم يعد صالحًا. يرجى مراجعة سلتك.', netErr: 'تعذر الوصول إلى الخادم. تحقق من الاتصال وحاول مجددًا.', gwErr: 'خدمة الدفع غير متاحة حاليًا. حاول مجددًا أو اختر الدفع نقدًا.',
  offline: 'أنت غير متصل: يتم عرض المنتجات المحفوظة. الطلب يحتاج إلى إنترنت.', testMode: 'وضع تجريبي: الدفع بالبطاقة محاكى ولا يتم خصم أي مبلغ حقيقي.', free1: '{0} مجانًا', cur: 'ر.س', back: 'رجوع', lang: 'English', tryAgain: 'حاول مجددًا', refresh: 'تحديث', lowStockNote: 'كمية محدودة', date: 'التاريخ', shipTo: 'التوصيل إلى', labelsT: 'المميزات', installT: 'ثبّت تطبيقنا', installD: 'بضغطة واحدة تضيفه إلى شاشتك الرئيسية', install: 'تثبيت', installIOS: 'للتثبيت: اضغط على زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».', installedOk: 'تم تثبيت التطبيق ✔' }
};
var L = {};
function sget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var ST = { lang: sget('shop-lang', ''), cart: sget('shop-cart', {}), fav: sget('shop-fav', []), cust: sget('shop-cust', {}), orders: sget('shop-orders', []), coupon: sget('shop-coupon', ''), pay: sget('shop-pay', 'cash'),
  products: [], cats: [], labels: [], lab: '', cfg: { storeName: { en: 'Store', ar: 'المتجر' }, pay: { cash: true, visa: true, mada: true, network: true }, vatRate: 0.15 }, priced: null, q: '', cat: '', offline: false, shown: 20, winStart: 0, cmsg: null, busy: false, errs: {} };
var $ = function (s, r) { return (r || document).querySelector(s); };
function t(k) { var s = (TX[ST.lang] || TX.en)[k]; if (s == null) s = TX.en[k] || k; for (var i = 1; i < arguments.length; i++) s = s.replace('{' + (i - 1) + '}', arguments[i]); return s; }
function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function bl(o) { if (!o) return ''; return o[ST.lang] || o.en || o.ar || ''; }
function money(n) { n = (Math.round(n * 100) / 100).toFixed(2); return '<span class="n">' + (ST.lang === 'ar' ? n + ' ' + t('cur') : t('cur') + ' ' + n) + '</span>'; }
function moneyT(n) { n = (Math.round(n * 100) / 100).toFixed(2); return ST.lang === 'ar' ? n + ' ' + t('cur') : t('cur') + ' ' + n; }
function hue(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360; return h; }
function tile(p) { return p.image ? '<img src="' + e(p.image) + '" alt="" loading="lazy">' : e(p.icon || '🛍️'); }
function tileBg(p) { return 'style="background:hsl(' + hue(p.id) + ',55%,92%)"'; }
function labelOf(id) { for (var i = 0; i < ST.labels.length; i++) if (ST.labels[i].id === id) return ST.labels[i]; return null; }
function labelIcons(p, max) { return (p.labels || []).map(labelOf).filter(Boolean).slice(0, max).map(function (l) { return '<span class="lb c-' + e(l.color || 'gray') + '" title="' + e(bl(l.name)) + '">' + e(l.icon) + '</span>'; }).join(''); }
function labelChips(p) { return (p.labels || []).map(labelOf).filter(Boolean).map(function (l) { return '<span class="lc c-' + e(l.color || 'gray') + '">' + e(l.icon) + ' ' + e(bl(l.name)) + '</span>'; }).join(''); }
function prod(id) { for (var i = 0; i < ST.products.length; i++) if (ST.products[i].id === id) return ST.products[i]; return null; }
function count() { var n = 0; for (var k in ST.cart) n += ST.cart[k]; return n; }
function toast(m) { var el = $('#toast'); el.textContent = m; el.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = ''; }, 2200); }
function saveCart() { sset('shop-cart', ST.cart); }
function api(path, opt) {
  opt = opt || {}; var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 20000);
  return fetch(path, { method: opt.method || 'GET', headers: opt.body ? { 'Content-Type': 'application/json' } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined, signal: ctl.signal })
    .then(function (r) { clearTimeout(to); return r.json().then(function (j) { return { status: r.status, json: j }; }); })
    .catch(function (err) { clearTimeout(to); throw err; });
}
function applyLang() { document.documentElement.lang = ST.lang; document.documentElement.dir = ST.lang === 'ar' ? 'rtl' : 'ltr'; document.title = bl(ST.cfg.storeName) || 'Store'; }
/* ---------- data ---------- */
function loadData(cb) {
  Promise.all([api('/api/config'), api('/api/products')]).then(function (r) {
    ST.cfg = r[0].json; ST.cats = r[1].json.categories; ST.labels = r[1].json.labels || []; ST.products = r[1].json.products; ST.offline = false; sset('shop-data', { cfg: ST.cfg, cats: ST.cats, labels: ST.labels, products: ST.products });
    cleanCart(); cb && cb();
  }).catch(function () {
    var d = sget('shop-data', null); if (d) { ST.cfg = d.cfg; ST.cats = d.cats; ST.labels = d.labels || []; ST.products = d.products; }
    ST.offline = true; cb && cb();
  });
}
function cleanCart() { var ch = false; for (var id in ST.cart) { var p = prod(id); if (!p || p.stock <= 0) { delete ST.cart[id]; ch = true; } else if (ST.cart[id] > p.stock) { ST.cart[id] = p.stock; ch = true; } } if (ch) saveCart(); }
var reqN = 0;
function reprice(cb) {
  var items = Object.keys(ST.cart).map(function (id) { return { id: id, qty: ST.cart[id] }; }), n = ++reqN;
  if (!items.length) { ST.priced = null; ST.cmsg = null; cb && cb(); return; }
  api('/api/cart/price', { method: 'POST', body: { items: items, coupon: ST.coupon } }).then(function (r) {
    if (n !== reqN) return; ST.priced = r.json; cb && cb();
  }).catch(function () { if (n !== reqN) return; ST.priced = null; cb && cb(); });
}
/* ---------- cart actions ---------- */
function setQty(id, q) {
  var p = prod(id); if (!p) return; q = Math.max(0, Math.min(q, p.stock, 99));
  if (q <= 0) delete ST.cart[id]; else ST.cart[id] = q; saveCart(); after();
}
function after() { chrome(); var v = route().v; if (v === 'home') drawGrid(); else if (v === 'p') drawProduct(); else if (v === 'fav') drawFav(); else if (v === 'cart') { drawCart(); } reprice(function () { chrome(); if (route().v === 'cart') drawCart(); }); }
function toggleFav(id) { var i = ST.fav.indexOf(id); if (i >= 0) ST.fav.splice(i, 1); else ST.fav.push(id); sset('shop-fav', ST.fav); var v = route().v; if (v === 'fav') drawFav(); else if (v === 'p') drawProduct(); else if (v === 'home') drawGrid(); chrome(); }
/* ---------- routing ---------- */
function route() { var h = (location.hash || '#/').slice(2).split('/'); var v = h[0] || 'home'; if (v === 'cat') return { v: 'home', cat: decodeURIComponent(h[1] || '') }; return { v: v, id: decodeURIComponent(h[1] || '') }; }
function go(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
/* ---------- chrome: nav + mini bar ---------- */
function chrome() {
  var n = count(), r = route().v, nav = $('#nav'), bar = $('#bar');
  var tabs = [['home', '🏠', t('home'), '#/'], ['fav', '♥', t('favs'), '#/fav'], ['cart', '🛒', t('cart'), '#/cart'], ['orders', '📦', t('orders'), '#/orders'],['coupons', '🎟️', t('myCoupons'), '#/coupons'], ['account','👤', t('account'), '#/account']];
  nav.hidden = false; nav.innerHTML = tabs.map(function (x) { var on = (x[0] === r) || (x[0] === 'home' && r === 'p'); var b = x[0] === 'cart' && n ? '<span class="b">' + n + '</span>' : ''; return '<a href="' + x[3] + '" class="' + (on ? 'on' : '') + '"><span class="i">' + x[1] + '</span>' + x[2] + b + '</a>'; }).join('');
  if (n && r !== 'cart' && r !== 'checkout' && r !== 'p' && r !== 'order') {
    var tot = ST.priced ? ST.priced.total : Object.keys(ST.cart).reduce(function (a, id) { var p = prod(id); return a + (p ? p.price * ST.cart[id] : 0); }, 0);
    bar.hidden = false; bar.innerHTML = '<button data-go="#/cart"><span>' + t('viewCart') + ' · ' + n + ' ' + t('items') + '</span><span>' + moneyT(tot) + '</span></button>';
  } else bar.hidden = true;
}
/* ---------- views ---------- */
function render() {
  applyLang();
  if (!ST.lang) { $('#nav').hidden = true; $('#bar').hidden = true; $('#app').innerHTML = '<div class="lang-pick"><h1>Choose your language<br>اختر لغتك</h1><button data-lang="ar">العربية</button><button data-lang="en" class="outline">English</button></div>'; return; }
  var r = route(); chrome();
  if (r.v === 'home') { if (r.cat !== undefined && location.hash.indexOf('#/cat/') === 0) ST.cat = r.cat; else if (location.hash === '#/' || location.hash === '') ST.cat = ST.cat; drawHome(); }
  else if (r.v === 'p') drawProduct();
  else if (r.v === 'fav') drawFav();
  else if (r.v === 'cart') { drawCart(); reprice(function () { chrome(); drawCart(); }); }
  else if (r.v === 'checkout') drawCheckout();
  else if (r.v === 'orders') drawOrders();
  else if (r.v === 'order') drawOrder(r.id);
  else if (r.v === 'coupons') drawMyCoupons();
  else if (r.v === 'account') drawAccount();
  else drawHome();
}
function topBar(title) { return '<div class="top"><h1>' + e(title) + '</h1><button class="lang" data-act="lang">' + t('lang') + '</button></div>'; }
function offlineNote() { return ST.offline ? '<div class="off">' + t('offline') + '</div>' : ''; }
function stepper(p) {
  var q = ST.cart[p.id] || 0;
  if (p.stock <= 0) return '<div class="low">' + t('out') + '</div>';
  if (!q) return '<button data-act="add" data-id="' + e(p.id) + '" aria-label="' + t('add') + '">+ ' + t('add') + '</button>';
  return '<div class="step"><button data-act="dec" data-id="' + e(p.id) + '" aria-label="-">−</button><b>' + q + '</b><button data-act="inc" data-id="' + e(p.id) + '" aria-label="+">+</button></div>';
}
function card(p) {
  var o = p.offer, fav = ST.fav.indexOf(p.id) >= 0;
  return '<div class="pc"><div class="ph" data-go="#/p/' + e(p.id) + '" ' + tileBg(p) + '>' + tile(p) + (o ? '<span class="badge">' + e(bl(o.label)) + '</span>' : '') + '</div><button class="heart ' + (fav ? 'on' : '') + '" data-act="fav" data-id="' + e(p.id) + '" aria-label="' + t('favs') + '">' + (fav ? '♥' : '♡') + '</button>' +
    '<div class="pb"><div class="pn" data-go="#/p/' + e(p.id) + '">' + e(bl(p.name)) + '</div>' + ((p.labels || []).length ? '<div class="lbs">' + labelIcons(p, 4) + '</div>' : '') + '<div>' + (o && o.salePrice != null ? '<span class="price">' + money(o.salePrice) + '</span><span class="old">' + money(p.price) + '</span>' : '<span class="price">' + money(p.price) + '</span>') + '</div>' +
    (p.stock > 0 && p.stock <= 5 ? '<div class="low">' + t('only', p.stock) + '</div>' : '') + '<div class="add">' + stepper(p) + '</div></div></div>';
}
function listFiltered() {
  var q = ST.q.trim().toLowerCase();
  return ST.products.filter(function (p) { var ln = (p.labels || []).map(labelOf).filter(Boolean).map(function (l) { return l.name.en + ' ' + l.name.ar; }).join(' '); return (!ST.cat || p.cat === ST.cat) && (!ST.lab || (p.labels || []).indexOf(ST.lab) >= 0) && (!q || (bl(p.name) + ' ' + bl(p.desc) + ' ' + (p.sku || '') + ' ' + ln).toLowerCase().indexOf(q) >= 0 || (p.name.en + ' ' + p.name.ar).toLowerCase().indexOf(q) >= 0); });
}
function drawGrid() { var g = $('#grid'); if (!g) return; var l = listFiltered();var fk = ST.q + '|' + ST.cat + '|' + ST.lab; if (ST._fk !== fk) { ST._fk = fk; ST.shown = 20; ST.winStart = 0; } var show = l.slice(ST.winStart, ST.winStart + ST.shown); g.innerHTML = show.length ? show.map(card).join('') + (ST.winStart + ST.shown < l.length ? '<div id="more" style="grid-column:1/-1;text-align:center;padding:12px;color:#888">... جاري التحميل</div>' : '') : '<div class="empty" style="grid-column:1/-1"><div class="e">🔍</div></div>'; var of = $('#offers'); if (of) drawOffers();watchMore(); }
function drawOffers() {
  var of = $('#offers'), all = ST.products.filter(function (p) { return p.offer && !ST.q && !ST.cat && !ST.lab; }), seen = {}, pick = [];
  all.forEach(function (p) { var k = bl(p.offer.label); if (!seen[k] && pick.length < 6) { seen[k] = 1; pick.push(p); } });
  all.forEach(function (p) { if (pick.length < 6 && pick.indexOf(p) < 0) pick.push(p); });
  of.innerHTML = pick.length ? '<h3>' + t('offers') + '</h3><div class="grid">' + pick.map(card).join('') + '</div>' : '';
}
function drawHome() {
  var chips = '<button class="chip ' + (!ST.cat ? 'on' : '') + '" data-cat="">' + t('all') + '</button>' + ST.cats.map(function (c) { return '<button class="chip ' + (ST.cat === c.id ? 'on' : '') + '" data-cat="' + e(c.id) + '">' + e(c.icon || '') + ' ' + e(bl(c.name)) + '</button>'; }).join('');
  var used = {}; ST.products.forEach(function (p) { (p.labels || []).forEach(function (id) { used[id] = 1; }); });
  var lchips = ST.labels.filter(function (l) { return used[l.id]; }).map(function (l) { return '<button class="chip sm ' + (ST.lab === l.id ? 'on' : '') + '" data-lab="' + e(l.id) + '">' + e(l.icon) + ' ' + e(bl(l.name)) + '</button>'; }).join('');
  $('#app').innerHTML = topBar(bl(ST.cfg.storeName)) + offlineNote() + installBanner() + '<input class="search" id="q" type="search" placeholder="' + t('search') + '" value="' + e(ST.q) + '"><div class="chips">' + chips + '</div>' + (lchips ? '<div class="chips" style="padding-top:0">' + lchips + '</div>' : '') + '<div id="offers"></div><h3>' + t('all') + '</h3><div class="grid" id="grid"></div>';
  drawGrid();
}
function drawProduct() {
  var p = prod(route().id); if (!p) { $('#app').innerHTML = topBar('') + '<div class="empty"><div class="e">🤷</div></div>'; return; }
  var o = p.offer, fav = ST.fav.indexOf(p.id) >= 0, q = ST.cart[p.id] || 0, rows = (p.details || []).map(function (d) { return '<tr><td>' + e(bl(d.k)) + '</td><td>' + e(bl(d.v)) + '</td></tr>'; }).join('');
  if (bl(p.brand)) rows = '<tr><td>' + t('brand') + '</td><td>' + e(bl(p.brand)) + '</td></tr>' + rows; if (p.sku) rows += '<tr><td>SKU</td><td><span class="n">' + e(p.sku) + '</span></td></tr>';
  $('#app').innerHTML = '<div class="top"><button class="outline sm" data-act="back">‹ ' + t('back') + '</button><div class="sp"></div><button class="lang" data-act="lang">' + t('lang') + '</button></div>' +
    '<div class="big" ' + tileBg(p) + '>' + tile(p) + (o ? '<span class="badge">' + e(bl(o.label)) + '</span>' : '') + '<button class="heart ' + (fav ? 'on' : '') + '" data-act="fav" data-id="' + e(p.id) + '">' + (fav ? '♥' : '♡') + '</button></div>' +
    '<div class="card"><h2 style="margin:0 0 6px">' + e(bl(p.name)) + '</h2><div class="tot">' + (o && o.salePrice != null ? money(o.salePrice) + '<span class="old">' + money(p.price) + '</span>' : money(p.price)) + '</div>' +
    (o ? '<div class="promo">' + e(bl(o.label)) + '</div>' : '') + ((p.labels || []).length ? '<div class="lcs">' + labelChips(p) + '</div>' : '') + (p.stock <= 0 ? '<div class="low">' + t('out') + '</div>' : p.stock <= 5 ? '<div class="low">' + t('only', p.stock) + '</div>' : '') + '</div>' +
    (bl(p.desc) ? '<div class="card"><h3 style="margin-top:0">' + t('desc') + '</h3><div>' + e(bl(p.desc)) + '</div></div>' : '') + (rows ? '<div class="card"><h3 style="margin-top:0">' + t('details') + '</h3><table class="det">' + rows + '</table></div>' : '') +
    '<div class="pbar">' + (p.stock <= 0 ? '<button class="main" disabled>' + t('out') + '</button>' : '<div class="step"><button data-act="dec" data-id="' + e(p.id) + '" aria-label="-">−</button><b>' + (q || 1) + '</b><button data-act="inc" data-id="' + e(p.id) + '" aria-label="+">+</button></div><button class="main" data-act="addq" data-id="' + e(p.id) + '">' + t('add') + '</button>') + '</div>';
  $('#bar').hidden = true;
}
function drawFav() {
  var l = ST.fav.map(prod).filter(Boolean);
  $('#app').innerHTML = topBar(t('favs')) + (l.length ? '<div class="grid">' + l.map(card).join('') + '</div>' : '<div class="empty"><div class="e">♡</div><p>' + t('nofav') + '</p><button data-go="#/">' + t('start') + '</button></div>');
}
function couponMsg() {
  var P = ST.priced, c = P && P.coupon; if (!ST.coupon || !c) return '';
  if (c.status === 'ok') return '<div class="cmsg ok">' + (c.freeShipping ? t('c_ok_ship') : t('c_ok', (c.discount).toFixed(2))) + '</div>';
  return '<div class="cmsg bad">' + t('c_' + c.status, c.min != null ? c.min : '') + '</div>';
}
  function myPhoneEmail() {
  var u = null;
  try { u = JSON.parse(localStorage.getItem('q_account') || 'null'); } catch (e) { u = null; }
  return { phone: (u && u.phone) || (ST.cust && ST.cust.phone) || '', email: (u && u.email) || (ST.cust && ST.cust.email) || '' };
}
function drawMyCoupons() {
  var me = myPhoneEmail();
  $('#app').innerHTML = topBar(t('myCoupons')) + '<div id="cpList"><div class="mu">…</div></div>';
  api('/api/customer/coupons?phone=' + encodeURIComponent(me.phone) + '&email=' + encodeURIComponent(me.email)).then(function (r) {
    var list = (r.json && r.json.coupons) || [];
    if (!list.length) { $('#cpList').innerHTML = '<div class="empty"><div class="e">🎟️</div><p>' + t('noCoupons') + '</p><button data-go="#/">'+ t('start') +'</button></div>'; return; }
    $('#cpList').innerHTML = list.map(function (c) {
      var val = c.type === 'free_shipping' ? t('free_shipping') : (c.type === 'percent' ? c.value + '%' : c.value + ' ر.س');
      var who = c.audience === 'specific' ? '⭐' : '🌍';
      return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><div><b>' + e(c.code) + '</b> ' + who + '<div style="font-size:18px;font-weight:700;margin-top:4px">' + e(val) + '</div><div class="mu">' + t('minOrder') + ': ' + (c.minOrder || 0) + ' ر.س' + (c.end ? ' · ' + t('end') + ': ' + e(c.end) : '') + '</div></div><button data-act="usecoupon" data-id="' + e(c.code) + '">' + t('useCoupon') + '</button></div></div>';
    }).join('');
  }).catch(function () { $('#cpList').innerHTML = '<div class="empty"><p>' + t('netErr') + '</p></div>'; });
}
function drawCart() {
  var P = ST.priced, ids = Object.keys(ST.cart);
  if (!ids.length) { $('#app').innerHTML = topBar(t('cart')) + '<div class="empty"><div class="e">🛒</div><p>' + t('emptyCart') + '</p><button data-go="#/">' + t('start') + '</button></div>'; return; }
  var lines = ids.map(function (id) {
    var p = prod(id); if (!p) return ''; var l = P && P.lines.filter(function (x) { return x.id === id; })[0], tot = l ? l.total : p.price * ST.cart[id];
    return '<div class="line"><div class="lt" ' + tileBg(p) + '>' + tile(p) + '</div><div class="sp"><div style="font-weight:600">' + e(bl(p.name)) + '</div><div class="mu">' + money(p.price) + '</div>' +
      (l && l.promo ? '<div class="promo">' + e(bl(l.promo.label)) + (l.promo.free ? ' · ' + t('free1', l.promo.free) : '') + '</div>' : '') + '<div class="row" style="margin-top:6px"><div class="step" style="width:120px"><button data-act="dec" data-id="' + e(id) + '" aria-label="-">−</button><b>' + ST.cart[id] + '</b><button data-act="inc" data-id="' + e(id) + '" aria-label="+">+</button></div><button class="outline sm" data-act="del" data-id="' + e(id) + '">' + t('remove') + '</button></div></div>' +
      '<div style="text-align:end;font-weight:700">' + money(tot) + (l && l.saved > 0 ? '<div class="old" style="margin:0">' + money(l.base) + '</div>' : '') + '</div></div>';
  }).join('');
  var sum = '';
  if (P) {
    sum = '<div class="sum"><div><span>' + t('subtotal') + '</span><span>' + money(P.subtotal + P.promoDiscount) + '</span></div>' + (P.promoDiscount > 0 ? '<div class="g"><span>' + t('offerDisc') + '</span><span>− ' + money(P.promoDiscount) + '</span></div>' : '') +
      (P.couponDiscount > 0 ? '<div class="g"><span>' + t('couponDisc') + '</span><span>− ' + money(P.couponDiscount) + '</span></div>' : '') + '<div><span>' + t('delivery') + '</span><span>' + (P.shipping > 0 ? money(P.shipping) : t('free')) + '</span></div>' +
      '<div class="t"><span>' + t('total') + '</span><span>' + money(P.total) + '</span></div><div class="mu" style="text-align:end">' + t('vat', moneyT(P.vat)) + '</div>' + (P.toFreeShipping > 0 ? '<div class="promo" style="margin-top:8px">' + t('freeAt', P.toFreeShipping.toFixed(2)) + '</div>' : '') + '</div>';
  } else sum = '<div class="mu">…</div>';
 $('#app').innerHTML = topBar(t('cart')) + '<div class="card">' + lines + '</div>' + couponMsg() + '<div class="card"><label style="margin-top:0">' + t('coupon') + '</label><div class="row"><input id="cc" value="' + e(ST.coupon || '') + '" placeholder="' + t('couponPh') + '"><button data-act="coupon">' + t('apply') + '</button></div>' +    
  (ST.coupon ? '<button class="outline sm" style="margin-top:8px" data-act="nocoupon">' + t('change') + '</button>' : '') + '</div><div class="card">' + sum + '</div>' +
    '<button style="width:100%;font-size:18px;padding:16px" data-go="#/checkout"' + (ST.offline ? ' disabled' : '') + '>' + t('checkout') + '</button>';
}
function drawCheckout() {
  if (!count()) { go('#/cart'); return; }
  var c = ST.cust, E = ST.errs, P = ST.priced, pm = ST.cfg.pay || {}, methods = [['cash', '💵', t('cash'), t('cashD')], ['visa', '💳', t('visa'), t('visaD')], ['mada', '💳', t('mada'), t('madaD')], ['network', '💳', t('network'), t('networkD')]].filter(function (m) { return pm[m[0]]; });
  if (!methods.some(function (m) { return m[0] === ST.pay; })) ST.pay = methods.length ? methods[0][0] : 'cash';
  var f = function (id, label, val, extra) { return '<label>' + label + '</label><input id="' + id + '" value="' + e(val || '') + '" ' + (extra || '') + '>' + (E[id] ? '<div class="err">' + E[id] + '</div>' : ''); };
  $('#app').innerHTML = '<div class="top"><button class="outline sm" data-go="#/cart">‹ ' + t('back') + '</button><div class="sp"></div></div><h2>' + t('checkout') + '</h2><div class="card"><h3 style="margin-top:0">' + t('yourDetails') + '</h3>' +
    f('name', t('name'), c.name, 'autocomplete="name"') + f('phone', t('phone'), c.phone, 'inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:start"') + f('city', t('city'), c.city, 'autocomplete="address-level2"') + f('address', t('address'), c.address, 'autocomplete="street-address"') + f('notes', t('notes'), c.notes) + '</div>' +
    '<div class="card"><h3 style="margin-top:0">' + t('payMethod') + '</h3>' + methods.map(function (m) { return '<label class="pm ' + (ST.pay === m[0] ? 'on' : '') + '" style="margin:0 0 8px;color:inherit;font-size:16px"><input type="radio" name="pay" value="' + m[0] + '" ' + (ST.pay === m[0] ? 'checked' : '') + '><span class="ic">' + m[1] + '</span><span><b>' + m[2] + '</b><small>' + m[3] + '</small></span></label>'; }).join('') + (E.payment ? '<div class="err">' + E.payment + '</div>' : '') + (ST.cfg.provider === 'demo' ? '<div class="off" style="margin:8px 0 0">' + t('testMode') + '</div>' : '') + '</div>' +
    '<div class="card sum"><div><span>' + t('items') + '</span><span>' + count() + '</span></div><div class="t"><span>' + t('total') + '</span><span>' + (P ? money(P.total) : '…') + '</span></div></div>' +
    '<button id="place" style="width:100%;font-size:18px;padding:16px"' + (ST.busy ? ' disabled' : '') + '>' + (ST.busy ? t('placing') : t('place') + ' · ' + (P ? moneyT(P.total) : '')) + '</button>';
  if (!P) reprice(function () { if (route().v === 'checkout') drawCheckout(); });
 setTimeout(showLocPicker, 50);
}
function readForm() { ['name', 'phone', 'city', 'address', 'notes'].forEach(function (k) { var el = $('#' + k); if (el) ST.cust[k] = el.value; }); var r = document.querySelector('input[name=pay]:checked'); if (r) ST.pay = r.value; sset('shop-cust', ST.cust); sset('shop-pay', ST.pay); }
// ===== لوكيشنات العميل =====
function getMyLocs(){
  var c = ST.cust || {};
  if(c.locations && c.locations.length){ return c.locations; }
  if(c.lat && c.lng){ return [{name: c.address || 'موقعي', lat: c.lat, lng: c.lng}]; }
  try{
    var s = localStorage.getItem('shop-locs');
    if(s){ var a = JSON.parse(s); if(a && a.length){ return a; } }
  }catch(e){}
  var la = localStorage.getItem('shop-lat'), ln = localStorage.getItem('shop-lng');
  if(la && ln){ return [{name: c.address || 'موقعي', lat: parseFloat(la), lng: parseFloat(ln)}]; }
  return [];
}
function saveLocs(list){
  if(!ST.cust) ST.cust = {};
  ST.cust.locations = list;
  if(list.length){ ST.cust.lat = list[0].lat; ST.cust.lng = list[0].lng; ST.cust.address = list[0].name; }
  if(typeof saveCust === 'function') saveCust();
  localStorage.setItem('shop-locs', JSON.stringify(list));
  try{
    var acc = JSON.parse(localStorage.getItem('q_account')||'{}');
    if(acc && (acc.email || acc.phone)){
      api('/api/customer/update', {method:'POST', body:{email:acc.email, phone:acc.phone, password:acc.pass, name:acc.name, city:acc.city, address:acc.addr, locations:list}}).catch(function(){});
    }
  }catch(e){}
  return true;
}
 function addNewLoc(){
  var _name = prompt('اسم اللوكيشن؟ مثال: المنزل / العمل');
  if(!_name) return;
  var _lat = prompt('الصق لينك جوجل ماب، أو اكتب خط العرض lat');
  if(!_lat) return;
  var _lng = null, _m = _lat.match(/(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  if(_m){ _lat = parseFloat(_m[1]); _lng = parseFloat(_m[2]); }
  else { _lat = parseFloat(_lat); _lng = parseFloat(prompt('اكتب خط الطول lng')); }
  if(isNaN(_lat) || isNaN(_lng)){ alert('لوكيشن غير صحيح'); return; }
  var _list = getMyLocs(); _list.push({ name: _name, lat: _lat, lng: _lng });
  saveLocs(_list); renderAccountLocs(); alert('تمت إضافة ' + _name);
}
function delLoc(i){ if(!confirm('تمسح اللوكيشن ده؟')) return; var _l = getMyLocs(); _l.splice(i,1); saveLocs(_l); renderAccountLocs(); }
function editLoc(i){
  var _l = getMyLocs(); var _old = _l[i];
  var _name = prompt('اسم اللوكيشن', _old.name); if(!_name) return;
  var _lat = prompt('خط العرض lat', _old.lat); if(!_lat) return;
  var _lng = prompt('خط الطول lng', _old.lng); if(!_lng) return;
  _l[i] = { name: _name, lat: parseFloat(_lat), lng: parseFloat(_lng) };
  saveLocs(_l); renderAccountLocs(); alert('تم التعديل');
}
function useMyGPS(i){
  if(!navigator.geolocation){ alert('المتصفح مش بيدعم GPS'); return; }
  navigator.geolocation.getCurrentPosition(function(p){
    var _l = getMyLocs();
    if(i === 'new'){ var _name = prompt('اسم اللوكيشن؟ مثال: المنزل / العمل') || 'موقعي'; _l.push({ name: _name, lat: p.coords.latitude, lng: p.coords.longitude }); }
    else { _l[i].lat = p.coords.latitude; _l[i].lng = p.coords.longitude; }
    saveLocs(_l); renderAccountLocs(); alert('تم تحديد موقعك');
  }, function(){ alert('فعل الـ GPS واسمح للمتصفح'); });
}
 function renderAccountLocs(){
  var _box = document.getElementById('myLocsBox');
  if(!_box) return;
  var _locs = getMyLocs();
  var _h = '<b>📍 لوكيشني</b><br>';
  if(!_locs.length){ _h += '<span style="color:#888">لسه مفيش لوكيشنات</span><br>'; }
  for(var i=0;i<_locs.length;i++){
    _h += '<div style="display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid #ddd;border-radius:10px;padding:8px;margin:6px 0"><span>📍 <b>'+_locs[i].name+'</b> - <a href="https://maps.google.com/?q='+_locs[i].lat+','+_locs[i].lng+'" target="_blank">فتح الخريطة</a></span><span><button onclick="editLoc('+i+')">تعديل</button> <button onclick="delLoc('+i+')">إزالة</button></span></div>';
  }
  _h += '<button onclick="addNewLoc()" style="width:100%;padding:10px;margin-top:6px">+ إضافة</button>';
  _box.innerHTML = _h;
}
function showLocPicker(){
  var _wrap = document.getElementById('locPickWrap');
  if(_wrap) return;
  var _locs = getMyLocs();
  var _d = document.createElement('div');
  _d.id = 'locPickWrap';
  _d.style.cssText = 'background:#f8f8f8;border:1px solid #ddd;border-radius:12px;padding:12px;margin:12px 0;';
  if(!_locs.length){ _d.innerHTML = '<b>📍 لوكيشن التوصيل:</b><br><span style="color:#c00">مفيش لوكيشن محفوظ، برجاء اضافة واحد من صفحة الحساب.</span>'; }
  else if(_locs.length === 1){ _d.innerHTML = '<b>📍 لوكيشن التوصيل:</b> ' + _locs[0].name + ' <span style="color:#0a7">✓ مثبت على اللوكيشن ده</span><select id="locPick" style="display:none"><option value="0">0</option></select><div id="locWarn"></div>'; }
  else { var _o=""; for(var i=0;i<_locs.length;i++){ _o+='<option value="'+i+'">'+_locs[i].name+'</option>'; } _d.innerHTML = '<b>📍 اختر لوكيشن التوصيل:</b><br><select id="locPick" style="width:100%;padding:10px;border-radius:8px;margin-top:6px;font-size:16px">'+_o+'</select><div id="locWarn"></div>'; }
  var _btn = document.getElementById('place');
  if(_btn && _btn.parentNode){ _btn.parentNode.insertBefore(_d, _btn); } else { var _app = document.getElementById('app'); if(_app) _app.appendChild(_d); }
  var _saved = parseInt(localStorage.getItem('selLocIdx')||'0');
  var _sel = document.getElementById('locPick');
  if(_sel && _locs[_saved]) _sel.value = _saved;
  function checkLoc(){
    var _idx = parseInt((_sel ? _sel.value : 0)||'0');
    localStorage.setItem('selLocIdx', _idx);
    var _chosen = _locs[_idx]; if(!_chosen) return;
    var _z = (ST.cfg || {}).deliveryZone || {};
    var _dkm = null;
    if(_z.lat && _z.lng && _z.radiusKm && _chosen.lat && _chosen.lng){
      var _R=6371, _dLa=(_chosen.lat-_z.lat)*Math.PI/180, _dLn=(_chosen.lng-_z.lng)*Math.PI/180;
      var _a=Math.sin(_dLa/2)*Math.sin(_dLa/2)+Math.cos(_z.lat*Math.PI/180)*Math.cos(_chosen.lat*Math.PI/180)*Math.sin(_dLn/2)*Math.sin(_dLn/2);
      _dkm=_R*2*Math.atan2(Math.sqrt(_a), Math.sqrt(1-_a));
    }
    var _outside = (_dkm !== null && _dkm > Number(_z.radiusKm));
    var _btn2 = document.getElementById('place');
    var _banner = document.getElementById('locWarnFixed');
    if(_outside){
      if(!_banner){
        _banner = document.createElement('div');
        _banner.id = 'locWarnFixed';
        _banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#c00;color:#fff;padding:14px;text-align:center;font-weight:bold;font-size:17px;';
        _banner.textContent = '⛔ هذا الموقع خارج نطاق التوصيل';
        document.body.appendChild(_banner);
      }
      var _w2 = document.getElementById('locWarn');
      if(_w2) _w2.innerHTML = '<div style="background:#ffe0e0;color:#c00;border:1px solid #c00;border-radius:8px;padding:10px;margin-top:10px;font-weight:bold;text-align:center">⛔ هذا الموقع خارج نطاق التوصيل</div>';
      if(_btn2){ _btn2.disabled = false; _btn2.style.opacity = '1'; }
    } else {
      if(_banner) _banner.remove();
      var _w3 = document.getElementById('locWarn');
      if(_w3) _w3.innerHTML = '';
      if(_btn2){ _btn2.disabled = false; _btn2.style.opacity = '1'; }
    }
  }
  if(_sel) _sel.onchange = checkLoc;
  checkLoc();
}
 function placeOrder() {
var _u = JSON.parse(localStorage.getItem('q_account')||'null');
if(!_u){ alert('الرجاء تسجيل الدخول'); go('#/account'); return; }
   var _locs = getMyLocs();
if(!_locs.length){ alert('لازم تحدد موقعك في حسابي الأول'); go('#/account'); return; }
var _sel = document.getElementById('locPick');
var _chosen = _locs[0];
if(_locs.length > 1 && _sel){ _chosen = _locs[parseInt(_sel.value) || 0] || _locs[0]; }
   var _pz = (ST.cfg || {}).deliveryZone || {};
if(_pz.lat && _pz.lng && _pz.radiusKm && _chosen.lat && _chosen.lng){
  var _R2=6371, _dLa2=(_chosen.lat-_pz.lat)*Math.PI/180, _dLn2=(_chosen.lng-_pz.lng)*Math.PI/180;
  var _a2=Math.sin(_dLa2/2)*Math.sin(_dLa2/2)+Math.cos(_pz.lat*Math.PI/180)*Math.cos(_chosen.lat*Math.PI/180)*Math.sin(_dLn2/2)*Math.sin(_dLn2/2);
  var _dkm2=_R2*2*Math.atan2(Math.sqrt(_a2), Math.sqrt(1-_a2));
  if(_dkm2 > Number(_pz.radiusKm)){ alert('⛔ هذا الموقع خارج نطاق التوصيل'); return; }
}

readForm(); var c = ST.cust, E = {}; ST.errs = E;
c.lat = _chosen.lat; c.lng = _chosen.lng; c.locName = _chosen.name || '';
c.locLink = 'https://maps.google.com/?q=' + c.lat + ',' + c.lng;
c.loc = c.locLink; c.location = c.locLink;
  if ((c.name || '').trim().length < 2) E.name = t('e_name');
  if (!/^\+?\d{7,15}$/.test((c.phone || '').replace(/[\s-]/g, ''))) E.phone = t('e_phone');  if ((c.city || '').trim().length < 2) E.city = t('e_city');
  if ((c.address || '').trim().length < 4) E.address = t('e_address');
   var _z = (ST.cfg||{}).deliveryZone || {}; if (_z.lat && _z.lng && _z.radiusKm && c.lat && c.lng) { var _R=6371, _dLa=(c.lat-_z.lat)*Math.PI/180, _dLn=(c.lng-_z.lng)*Math.PI/180, _a=Math.sin(_dLa/2)*Math.sin(_dLa/2)+Math.cos(_z.lat*Math.PI/180)*Math.cos(c.lat*Math.PI/180)*Math.sin(_dLn/2)*Math.sin(_dLn/2); var _d=_R*2*Math.atan2(Math.sqrt(_a), Math.sqrt(1-_a)); if (_d > _z.radiusKm) { alert(t('noDelivery')); return; } }
  if (Object.keys(E).length) { drawCheckout(); var first = $('.err'); if (first) first.scrollIntoView({ block: 'center' }); return; }
  ST.busy = true; drawCheckout();
  api('/api/orders', { method: 'POST', body: {customerFcmToken: localStorage.getItem('customerFcmToken') || '', items: Object.keys(ST.cart).map(function (id) { return { id: id, qty: ST.cart[id] }; }), coupon: ST.coupon, customer: c, payment: ST.pay, lang: ST.lang } }).then(function (r) {
    ST.busy = false;
    if (r.status === 200) {
      var o = r.json.order; ST.orders.unshift(o.id); sset('shop-orders', ST.orders.slice(0, 50)); ST.cart = {}; saveCart(); ST.coupon = ''; sset('shop-coupon', ''); ST.priced = null;
      if (r.json.pay && r.json.pay.type === 'redirect') { location.href = r.json.pay.url + (r.json.pay.url.indexOf('/pay/demo/') === 0 ? '?lang=' + ST.lang : ''); return; }
      go('#/order/' + o.id); return;
    }
    if (r.status === 409) { if (r.json.priced) { ST.priced = r.json.priced; r.json.priced.lines.forEach(function (l) { if (l.unavailable) delete ST.cart[l.id]; else ST.cart[l.id] = l.qty; }); saveCart(); } toast(t(r.json.error === 'coupon' ? 'couponFix' : 'stockFix')); loadData(function () { go('#/cart'); }); return; }
    if (r.status === 400 && r.json.error) { ST.errs = {}; var map = { name: 'e_name', phone: 'e_phone', city: 'e_city', address: 'e_address', payment: 'e_payment' }; if (map[r.json.error]) ST.errs[r.json.error === 'payment' ? 'payment' : r.json.error] = t(map[r.json.error]); drawCheckout(); return; }
    toast(t(r.status === 502 ? 'gwErr' : 'netErr')); drawCheckout();
  }).catch(function () { ST.busy = false; toast(t('netErr')); drawCheckout(); });
}
function statusTag(o) { var cls = o.status === 'cancelled' ? 'b' : o.status === 'pending_payment' ? 'w' : ''; return '<span class="status ' + cls + '">' + t('st_' + o.status) + '</span>'; }
function orderCard(o, full) {
  var tt = o.totals, pm = o.payment, pmName = pm.method === 'cash' ? t('cash') : pm.method === 'visa' ? t('visa') : t('mada'), card = pm.last4 ? ' ••••' + pm.last4 : '';
  return '<div class="card"><div class="row"><b class="sp">' + t('orderNo', '<span class="n">' + o.no + '</span>') + '</b>' + statusTag(o) + '</div><div class="mu">' + new Date(o.createdAt).toLocaleString(ST.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB') + '</div>' +
    (full ? o.items.map(function (i) { return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--bd)"><span class="sp">' + e(bl(i.name)) + ' × <span class="n">' + i.qty + '</span>' + (i.promo ? '<div class="promo">' + e(bl(i.promo)) + '</div>' : '') + '</span><span>' + money(i.total) + '</span></div>'; }).join('') +
      '<div class="sum"><div><span>' + t('subtotal') + '</span><span>' + money(tt.subtotal) + '</span></div>' + (tt.couponDiscount > 0 ? '<div class="g"><span>' + t('couponDisc') + (o.coupon ? ' (' + e(o.coupon) + ')' : '') + '</span><span>− ' + money(tt.couponDiscount) + '</span></div>' : '') + '<div><span>' + t('delivery') + '</span><span>' + (tt.shipping > 0 ? money(tt.shipping) : t('free')) + '</span></div><div class="t"><span>' + t('total') + '</span><span>' + money(tt.total) + '</span></div><div class="mu">' + t('vat', moneyT(tt.vat)) + '</div></div>' : '<div class="tot" style="margin-top:6px">' + money(tt.total) + '</div>') +
    '<div class="row" style="margin-top:8px"><span class="mu sp">' + t('payment') + ': ' + pmName + card + '</span><span class="status ' + (pm.status === 'paid' ? '' : pm.status === 'failed' ? 'b' : 'w') + '">' + t('ps_' + pm.status) + '</span></div></div>';
}

function drawAccount(){
var u = JSON.parse(localStorage.getItem('q_account')||'null');
var savedLoc = localStorage.getItem('q_loc')||'';
var html = topBar(t('account')) + '<div class="card"><h3>👤 ' + t('account') + '</h3>';
if(!u){
  html += '<p>مرحباً بكم</p>'
    + '<div class="row" style="margin-top:10px"><button onclick="showLogin()" style="flex:1">🔑 تسجيل دخول</button></div>'
    + '<div class="row" style="margin-top:8px"><button class="outline" onclick="showRegister()" style="flex:1">📝 تسجيل جديد</button></div>';
}else{
html += '<p><b>'+(u.name||'')+'</b><br>'+(u.phone||'')+'<br>'+(u.email||'مفيش إيميل')+'</p>'
 + '<div style="text-align:left;margin-top:8px"><button onclick="editAccount()">تعديل الحساب</button></div>'
+ '<div id="myLocsBox" style="margin-top:14px"></div>'
+ '<div class="row" style="margin-top:14px"></div>'
+ '<div style="margin-top:14px"><button class="outline" style="width:100%" onclick="logoutAccount()">تسجيل خروج</button></div>';
}
html += '</div>';
$('#app').innerHTML = html;
 renderAccountLocs();
}
function getLoc(){
if(!navigator.geolocation){ toast('GPS غير متاح'); return; }
navigator.geolocation.getCurrentPosition(function(p){
var s = p.coords.latitude + ',' + p.coords.longitude;
localStorage.setItem('q_loc', s);
var el = $(' #ac_loc'); if(el) el.textContent = s;
toast('تم حفظ موقعك 📍');
}, function(){ toast('لم نستطع تحديد الموقع'); });
}
function saveAccount(){
var u = {name: $(' #ac_name').value, phone: $(' #ac_phone').value, pass: $(' #ac_pass').value, addr: $(' #ac_addr').value, city: $(' #ac_city').value, email: $(' #ac_email').value};
if(!u.name || !u.phone){ toast('اكتب الاسم والجوال'); return; }
localStorage.setItem('q_account', JSON.stringify(u));
toast('تم حفظ حسابك ✅'); drawAccount();
}
function updateAddr(){
var v = $(' #ac_addr2').value; if(!v) return;
var u = JSON.parse(localStorage.getItem('q_account')||'{}'); u.addr = v;
localStorage.setItem('q_account', JSON.stringify(u)); toast('تم حفظ العنوان ✅'); drawAccount();
}
function logoutAccount(){ localStorage.removeItem('q_account'); drawAccount(); }
 function drawOrders() {
  $('#app').innerHTML = topBar(t('myOrders')) + '<div id="ol"><div class="mu">…</div></div>';
  if (!ST.orders.length) { $('#ol').innerHTML = '<div class="empty"><div class="e">📦</div><p>' + t('noOrders') + '</p><button data-go="#/">' + t('start') + '</button></div>'; return; }
  Promise.all(ST.orders.slice(0, 20).map(function (id) { return api('/api/orders/' + encodeURIComponent(id)).then(function (r) { return r.status === 200 ? r.json.order : null; }).catch(function () { return null; }); })).then(function (l) {
    l = l.filter(Boolean); if (route().v !== 'orders') return; $('#ol').innerHTML = l.length ? l.map(function (o) { return '<div data-go="#/order/' + e(o.id) + '" style="cursor:pointer">' + orderCard(o, false) + '</div>'; }).join('') : '<div class="empty"><div class="e">📦</div><p>' + t('noOrders') + '</p></div>';
  });
}
function drawOrder(id) {
  $('#app').innerHTML = '<div class="top"><button class="outline sm" data-go="#/orders">‹ ' + t('myOrders') + '</button><div class="sp"></div><button class="lang" data-act="lang">' + t('lang') + '</button></div><div id="od"><div class="mu">…</div></div>';
  api('/api/orders/' + encodeURIComponent(id)).then(function (r) {
    if (route().v !== 'order') return; var el = $('#od');
    if (r.status !== 200) { el.innerHTML = '<div class="empty"><div class="e">🤷</div></div>'; return; }
    var o = r.json.order, msg = o.status === 'pending_payment' ? '<div class="off">' + t('waitPay') + '</div>' : o.payment.status === 'paid' && o.payment.method !== 'cash' ? '<div class="card" style="background:var(--g2);color:var(--g);font-weight:600">✓ ' + t('paidOk') + '</div>' : '<div class="card" style="background:var(--g2);color:var(--g);font-weight:600">✓ ' + t('thanks') + '</div>';
    if (o.status === 'cancelled') msg = '';
    el.innerHTML = msg + orderCard(o, true) + (r.json.payUrl ? '<a href="' + e(r.json.payUrl) + '?lang=' + ST.lang + '"><button style="width:100%">' + t('payNow') + '</button></a>' : '') + '<button class="outline" style="width:100%;margin-top:8px" data-go="#/">' + t('cont') + '</button>';
  }).catch(function () { $('#od').innerHTML = '<div class="off">' + t('netErr') + '</div><button data-act="retry">' + t('tryAgain') + '</button>'; });
}
/* ---------- install banner (one tap on Android, short hint on iPhone) ---------- */
var deferred = null;
function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function installBanner() {
  if (standalone() || sget('shop-nobanner', 0) > Date.now()) return '';
  if (deferred) return '<div class="ib"><div class="sp"><b>' + t('installT') + '</b><div class="mu">' + t('installD') + '</div></div><button data-act="install">' + t('install') + '</button><button class="outline sm" data-act="hideib" aria-label="x">×</button></div>';
  if (isIOS()) return '<div class="ib"><div class="sp"><b>' + t('installT') + '</b><div class="mu">' + t('installIOS') + '</div></div><button class="outline sm" data-act="hideib" aria-label="x">×</button></div>';
  return '';
}
window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); deferred = ev; if (route().v === 'home' && ST.lang) drawHome(); });
window.addEventListener('appinstalled', function () { deferred = null; toast(t('installedOk')); if (route().v === 'home') drawHome(); });
/* ---------- events ---------- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act],[data-go],[data-cat],[data-lang],[data-lab]'); if (!el) return;
  var id = el.getAttribute('data-id'), act = el.getAttribute('data-act');
  if (el.hasAttribute('data-lang')) { ST.lang = el.getAttribute('data-lang'); sset('shop-lang', ST.lang); render(); return; }
  if (el.hasAttribute('data-cat')) { ST.cat = el.getAttribute('data-cat'); drawHome(); return; }
  if (el.hasAttribute('data-lab')) { var lv = el.getAttribute('data-lab'); ST.lab = ST.lab === lv ? '' : lv; drawHome(); return; }
  if (el.hasAttribute('data-go')) { ev.preventDefault(); go(el.getAttribute('data-go')); return; }
  if (act === 'lang') { ST.lang = ST.lang === 'ar' ? 'en' : 'ar'; sset('shop-lang', ST.lang); render(); return; }
  if (act === 'add') { setQty(id, 1); toast(t('addedT')); return; }
  if (act === 'inc') { setQty(id, (ST.cart[id] || (route().v === 'p' ? 1 : 0)) + 1); return; }
  if (act === 'dec') { if (route().v === 'p' && !ST.cart[id]) return; setQty(id, (ST.cart[id] || 1) - 1); return; }
  if (act === 'addq') { if (!ST.cart[id]) setQty(id, 1); toast(t('addedT')); return; }
  if (act === 'del') { setQty(id, 0); return; }
  if (act === 'fav') { ev.stopPropagation(); toggleFav(id); return; }
  if (act === 'back') { if (history.length > 1) history.back(); else go('#/'); return; }
  if (act === 'coupon') { ST.coupon = ($('#cc').value || '').trim(); sset('shop-coupon', ST.coupon); reprice(function () { drawCart(); chrome(); }); return; }
  if (act === 'usecoupon') { var code = el.getAttribute('data-id') || ''; ST.coupon = code; sset('shop-coupon', code); ST.cmsg = t('couponApplied'); go('#/cart'); return; }
  if (act === 'nocoupon') { ST.coupon = ''; sset('shop-coupon', ''); reprice(function () { drawCart(); chrome(); }); return; }
  if (act === 'retry') { render(); return; }
  if (act === 'install') { if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; drawHome(); }); } return; }
  if (act === 'hideib') { sset('shop-nobanner', Date.now() + 7 * 864e5); drawHome(); return; }
});
document.addEventListener('click', function (ev) { if (ev.target.id === 'place') placeOrder(); });
document.addEventListener('input', function (ev) { if (ev.target.id === 'q') { ST.q = ev.target.value; drawGrid(); } });
document.addEventListener('change', function (ev) { if (ev.target.name === 'pay') { readForm(); drawCheckout(); } if (ev.target.closest && ev.target.closest('#app') && route().v === 'checkout' && ['name', 'phone', 'city', 'address', 'notes'].indexOf(ev.target.id) >= 0) readForm(); });
document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id === 'cc') { ev.preventDefault(); $('[data-act=coupon]').click(); } });
window.addEventListener('online', function () { loadData(render); });
window.addEventListener('offline', function () { ST.offline = true; render(); });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
loadData(function () { render(); reprice(function () { chrome(); }); });
window.__shop = { ST: ST, t: t, render: render };
 function getMyLocation() {
  if (!navigator.geolocation) {
    alert('متصفحك لا يدعم تحديد الموقع');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    function(position) {
    var lat = position.coords.latitude;
var lng = position.coords.longitude;
localStorage.setItem('shop-lat', lat);
localStorage.setItem('shop-lng', lng);
if (window.ST) { ST.cust = ST.cust || {}; ST.cust.lat = lat; ST.cust.lng = lng; ST.cust.locLink = 'https://maps.google.com/?q=' + lat + ',' + lng; }
alert('تم تحديد موقعك ✅\n' + lat + ', ' + lng);
    },
    function(error) {
      if (error.code === error.PERMISSION_DENIED) {
        alert('تم رفض إذن الموقع ❌\n\nروح للإعدادات وافتح اللوكيشن عشان نقدر نحدد مكانك');
      } else {
        alert('لم نستطع تحديد موقعك، حاول مرة أخرى');
      }
    }
  );
}
window.getMyLocation = getMyLocation;
 window.saveAccount = saveAccount;
 window.getMyLocs = getMyLocs;
window.saveLocs = saveLocs;
window.renderAccountLocs = renderAccountLocs;
window.addNewLoc = addNewLoc;
window.delLoc = delLoc;
window.editLoc = editLoc;
window.logoutAccount = logoutAccount;
window.showLocPicker = showLocPicker;
window.getLoc = getLoc;
 // ===== FIX: خريطة + حساب =====
var _map, _marker, _picked;
function openMapPicker(oldLoc, onSave){
  var old = document.getElementById('mapWrap'); if(old) old.remove();
  var html = '<div id="mapWrap" style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center">'
    + '<div style="background:#fff;width:92%;max-width:480px;border-radius:14px;padding:14px">'
    + '<b>📍 اختر موقعك من الخريطة</b>'
    + '<div id="pickMap" style="height:320px;border-radius:10px;margin:10px 0"></div>'
    + '<input id="pickName" placeholder="اسم المكان - مثال: المنزل / العمل" style="width:100%;padding:10px" value="'+(oldLoc?oldLoc.name:'')+'">'
    + '<div style="display:flex;gap:8px;margin-top:10px"><button onclick="confirmMapPick()" style="flex:1">حفظ المكان ✅</button><button class="outline" onclick="closeMapPick()">إلغاء</button></div>'
    + '</div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  var lat = oldLoc?oldLoc.lat:26.33, lng = oldLoc?oldLoc.lng:43.97;
 if(_map){ try{ _map.remove(); }catch(e){} _map = null; }
_map = window.L.map('pickMap').setView([lat,lng], 18);
window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19}).addTo(_map);
window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19}).addTo(_map);
setTimeout(function(){ _map.invalidateSize(); _map.setView([lat,lng],18); _map.setZoom(18); }, 800);
_marker = window.L.marker([lat,lng],{draggable:true, icon: window.L.divIcon({className:'', html:'<div style="font-size:32px;line-height:1">📍</div>', iconSize:[32,32], iconAnchor:[16,32]})}).addTo(_map);
 _picked = {lat:lat, lng:lng};
  _map.on('click', function(e){ _picked = {lat:e.latlng.lat, lng:e.latlng.lng}; _marker.setLatLng(e.latlng); });
  _marker.on('dragend', function(){ var p=_marker.getLatLng(); _picked={lat:p.lat,lng:p.lng}; });
  window._onMapSave = onSave;
}
function confirmMapPick(){
  var name = document.getElementById('pickName').value.trim();
  if(!name){ alert('اكتب اسم المكان'); return; }
  window._onMapSave(name, _picked.lat, _picked.lng);
  closeMapPick();
}
function closeMapPick(){ var w=document.getElementById('mapWrap'); if(w) w.remove(); }
function addNewLoc(){
  openMapPicker(null, function(name, lat, lng){
    var list = getMyLocs(); list.push({name:name, lat:lat, lng:lng});
   saveLocs(list); renderAccountLocs(); toast('تمت إضافة '+name);
  });
}
function editLoc(i){
  var list = getMyLocs(); var old = list[i];
  openMapPicker(old, function(name, lat, lng){
    list[i] = {name:name, lat:lat, lng:lng};
 saveLocs(list); renderAccountLocs(); toast('تم التعديل ✅');
  });
}
function editAccount(){
  var u = JSON.parse(localStorage.getItem('q_account')||'{}');
  var html = '<div class="card"><h3>✏️ تعديل الحساب</h3>'
    + '<input id="ac_name" value="'+(u.name||'')+'" placeholder="الاسم" style="width:100%;margin-top:8px;padding:10px">'
    + '<input id="ac_phone" value="'+(u.phone||'')+'" placeholder="الجوال" style="width:100%;margin-top:8px;padding:10px">'
    + '<input id="ac_email" value="'+(u.email||'')+'" placeholder="الايميل" style="width:100%;margin-top:8px;padding:10px">'
    + '<input id="ac_pass" type="password" value="'+(u.pass||'')+'" placeholder="كلمة السر" style="width:100%;margin-top:8px;padding:10px">'
    + '<div style="display:flex;gap:8px;margin-top:10px"><button onclick="saveAccount()">حفظ التعديل ✅</button><button class="outline" onclick="drawAccount()">إلغاء</button></div></div>';
  document.getElementById('app').innerHTML = html;
}
 window.editAccount = editAccount;
function saveAccount(){
  var old = JSON.parse(localStorage.getItem('q_account')||'{}');
  var pass = document.getElementById('ac_pass').value;
  if(!pass) pass = old.pass || '';
  var u = { name: document.getElementById('ac_name').value, phone: document.getElementById('ac_phone').value, email: document.getElementById('ac_email').value, pass: pass, addr: old.addr||'', city: old.city||'عنيزة' };
  if(!u.name || !u.phone){ toast('اكتب الاسم والجوال'); return; }
  if(!u.email || !u.pass){ toast('اكتب الايميل والباسورد'); return; }
  var users = JSON.parse(localStorage.getItem('q_users')||'[]');
  var idx = users.findIndex(function(x){ return x.email===u.email; });
  if(idx>=0) users[idx]=u; else users.push(u);
  localStorage.setItem('q_users', JSON.stringify(users));
  localStorage.setItem('q_account', JSON.stringify(u));
  toast('تم حفظ حسابك ✅'); drawAccount();
}
function showLogin(){
  var html = '<div class="card"><h3>🔑 تسجيل دخول</h3>'
    + '<input id="lg_email" placeholder="الايميل" style="width:100%;margin-top:8px;padding:10px">'
    + '<input id="lg_pass" type="password" placeholder="كلمة السر" style="width:100%;margin-top:8px;padding:10px">'
    + '<div style="display:flex;gap:8px;margin-top:10px"><button onclick="loginAccount()">دخول</button><button class="outline" onclick="drawAccount()">رجوع</button></div></div>';
  document.getElementById('app').innerHTML = html;
}
function loginAccount(){
  var email = document.getElementById('lg_email').value.trim();
  var pass = document.getElementById('lg_pass').value;
  var users = JSON.parse(localStorage.getItem('q_users')||'[]');
  var found = users.find(function(x){ return x.email===email && x.pass===pass; });
  if(!found){ toast('الايميل أو الباسورد غلط'); return; }
  localStorage.setItem('q_account', JSON.stringify(found));
  toast('أهلاً بيك يا '+found.name+' ✅'); drawAccount();
}
function showRegister(){
  localStorage.removeItem('q_account');
  drawAccount();
}
function logoutAccount(){
  localStorage.removeItem('q_account');
  drawAccount();
}
window.openMapPicker = openMapPicker;
window.confirmMapPick = confirmMapPick;
window.closeMapPick = closeMapPick;
window.addNewLoc = addNewLoc;
window.editLoc = editLoc;
window.editAccount = editAccount;
window.saveAccount = saveAccount;
window.showLogin = showLogin;
window.loginAccount = loginAccount;
window.showRegister = showRegister;
window.logoutAccount = logoutAccount;
 function showRegister(){
  var html = topBar(t('account')) + '<div class="card"><h3>📝 تسجيل جديد</h3>'
    + '<div class="row"><input id="ac_name" placeholder="الاسم"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_phone" placeholder="رقم الجوال"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_email" placeholder="الايميل"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_pass" type="password" placeholder="كلمة السر"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_addr" placeholder="العنوان"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_city" placeholder="المدينة"></div>'
    + '<div class="row" style="margin-top:10px"><button onclick="saveAccount()">حفظ ✅</button> <button class="outline" onclick="drawAccount()">رجوع</button></div></div>';
  document.getElementById('app').innerHTML = html;
}
function showLogin(){
  var html = topBar(t('account')) + '<div class="card"><h3>🔑 تسجيل دخول</h3>'
    + '<div class="row"><input id="lg_email" placeholder="الايميل أو رقم الجوال"></div>'
    + '<div class="row" style="margin-top:8px"><input id="lg_pass" type="password" placeholder="كلمة السر"></div>'
    + '<div class="row" style="margin-top:10px"><button onclick="loginAccount()">دخول ✅</button> <button class="outline" onclick="drawAccount()">رجوع</button></div></div>';
  document.getElementById('app').innerHTML = html;
}
function loginAccount(){
  var email = document.getElementById('lg_email').value.trim();
  var pass = document.getElementById('lg_pass').value;
  if(!email || !pass){ toast('اكتب الايميل أو رقم الجوال وكلمة السر'); return; }
  api('/api/customer/login', {method:'POST', body:{email:email, phone:email, password:pass}}).then(function(r){
    if(r.status === 200 && r.json && r.json.customer){
      var c = r.json.customer;
      var u = {name:c.name||'', phone:c.phone||'', email:c.email||email, pass:pass, addr:c.address||'', city:c.city||''};
      localStorage.setItem('q_account', JSON.stringify(u));
      var users = JSON.parse(localStorage.getItem('q_users')||'[]');
      var idx = users.findIndex(function(x){ return x.email===u.email; });
      if(idx>=0) users[idx]=u; else users.push(u);
      localStorage.setItem('q_users', JSON.stringify(users));
      if(c.locations && c.locations.length && typeof saveLocs === 'function'){ try{ saveLocs(c.locations); }catch(e){} }
      else if(c.lat && c.lng && typeof saveLocs === 'function'){ try{ saveLocs([{name:c.address||'موقعي', lat:c.lat, lng:c.lng}]); }catch(e){} }
      drawAccount();
      toast('أهلاً بيك ' + (u.name||''));
      return;
    }
    var users2 = JSON.parse(localStorage.getItem('q_users')||'[]');
    var found = users2.find(function(x){ return (x.email === email || x.phone === email) && x.pass === pass; });
    if(!found){ toast('الايميل أو رقم الجوال أو كلمة السر غلط'); return; }
    localStorage.setItem('q_account', JSON.stringify(found));
    drawAccount();
    toast('أهلاً بيك ' + (found.name||''));
  }).catch(function(){
    var users3 = JSON.parse(localStorage.getItem('q_users')||'[]');
    var found2 = users3.find(function(x){ return (x.email === email || x.phone === email) && x.pass === pass; });
    if(!found2){ toast('الايميل أو رقم الجوال أو كلمة السر غلط'); return; }
    localStorage.setItem('q_account', JSON.stringify(found2));
    drawAccount();
    toast('أهلاً بيك ' + (found2.name||''));
  });
}
   
function saveAccount(){
  var name = document.getElementById('ac_name').value.trim();
  var phone = document.getElementById('ac_phone').value.trim();
  var email = document.getElementById('ac_email').value.trim();
  var pass = document.getElementById('ac_pass').value;
  var addr = document.getElementById('ac_addr') ? document.getElementById('ac_addr').value.trim() : '';
  var city = document.getElementById('ac_city') ? document.getElementById('ac_city').value.trim() : '';
  if(!name || !phone || !email || !pass){ toast('كمل كل البيانات'); return; }
  var u = {name:name, phone:phone, email:email, pass:pass, addr:addr, city:city};
  var users = JSON.parse(localStorage.getItem('q_users')||'[]');
  var idx = users.findIndex(function(x){ return x.email === email; });
  if(idx >= 0) users[idx] = u; else users.push(u);
  localStorage.setItem('q_users', JSON.stringify(users));
  localStorage.setItem('q_account', JSON.stringify(u));
  try{
    var locs = [];
    if(typeof _regLoc !== 'undefined' && _regLoc) locs = [_regLoc];
    else if(typeof getMyLocs === 'function'){ try{ locs = getMyLocs() || []; }catch(e){} }
    api('/api/customer/register', {method:'POST', body:{name:name, phone:phone, email:email, password:pass, city:city, address:addr, locations:locs}}).then(function(r){
      if(r.status === 200 && r.json && r.json.customer){ localStorage.setItem('q_account', JSON.stringify(u)); }
    }).catch(function(){});
  }catch(e){}
  drawAccount();
  toast('تم حفظ البيانات ✅');
}
 // ===== FIX FINAL كامل: لوكيشن في التسجيل + إضافة + تعديل =====
var _map, _marker, _picked, _regLoc = null;

function ensureLeaflet(cb){
if(window.leaflet) window.L = window.leaflet;
if(window.L && typeof window.L.map === 'function') return cb();
  var s = document.createElement('script');
  s.src = 'leaflet.js';
  s.onload = function(){ if(window.leaflet) window.L = window.leaflet; cb(); };
  document.head.appendChild(s);
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'leaflet.css';
  document.head.appendChild(l);
}

function openMapPicker(oldLoc, onSave){
  var old = document.getElementById('mapWrap'); if(old) old.remove();
  var lat = oldLoc ? oldLoc.lat : 26.33, lng = oldLoc ? oldLoc.lng : 43.97;
  var html = '<div id="mapWrap" style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px">'
    + '<div style="background:#fff;width:100%;max-width:480px;border-radius:14px;padding:14px">'
    + '<b>📍 اختر موقعك من الخريطة</b>'
    + '<div id="pickMap" style="height:320px;border-radius:10px;margin:10px 0;background:#eee"></div>'
    + '<input id="pickName" placeholder="اسم المكان - مثال: المنزل / العمل" style="width:100%;padding:10px;box-sizing:border-box" value="'+(oldLoc?oldLoc.name:'')+'">'
    + '<button onclick="useMyGPSInPicker()" class="outline" style="width:100%;margin-top:8px">📍 استخدم موقعي الحالي GPS</button>'
    + '<div style="display:flex;gap:8px;margin-top:10px"><button onclick="confirmMapPick()" style="flex:1">حفظ المكان ✅</button><button class="outline" onclick="closeMapPick()">إلغاء</button></div>'
    + '<div id="pickErr" style="color:#c00;font-size:13px;margin-top:6px"></div>'
    + '</div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  _picked = {lat:lat, lng:lng};
  window._onMapSave = onSave;
  ensureLeaflet(function(){
    if(!window.L){ document.getElementById('pickErr').textContent = 'الخريطة مش راضية تتحمل، دوس استخدم موقعي الحالي GPS'; return; }
    if(_map){ try{_map.remove();}catch(e){} _map=null; }
    _map = window.L.map('pickMap').setView([lat,lng], 18);
window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19}).addTo(_map);
window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19}).addTo(_map);
_marker = window.L.marker([lat,lng],{draggable:true, icon: window.L.divIcon({className:'', html:'<div style="font-size:32px;line-height:1">📍</div>', iconSize:[32,32], iconAnchor:[16,32]})}).addTo(_map);
   _map.on('click', function(e){ _picked={lat:e.latlng.lat, lng:e.latlng.lng}; _marker.setLatLng(e.latlng); });
    _marker.on('dragend', function(){ var p=_marker.getLatLng(); _picked={lat:p.lat, lng:p.lng}; });
    setTimeout(function(){ _map.invalidateSize(); _map.setView([lat,lng],18); }, 300);
setTimeout(function(){ _map.invalidateSize(); _map.setView([lat,lng],18); _map.setZoom(18); }, 900);
  });
}
function useMyGPSInPicker(){
  if(!navigator.geolocation){ alert('فعل الـ GPS'); return; }
  navigator.geolocation.getCurrentPosition(function(p){
    _picked = {lat:p.coords.latitude, lng:p.coords.longitude};
    if(_map){ _map.setView([_picked.lat,_picked.lng],18); _marker.setLatLng([_picked.lat,_picked.lng]); }
    toast('تم تحديد موقعك 📍');
  }, function(){ alert('اسمح للمتصفح يحدد موقعك، أو اختار من الخريطة'); });
}
function confirmMapPick(){
  var name = document.getElementById('pickName').value.trim();
  if(!name){ alert('اكتب اسم المكان'); return; }
  if(!_picked){ alert('اختار مكان من الخريطة'); return; }
  window._onMapSave(name, _picked.lat, _picked.lng);
  closeMapPick();
}
function closeMapPick(){ var w=document.getElementById('mapWrap'); if(w) w.remove(); }

// 1 - إضافة لوكيشن تاني: الخريطة تفتح لوحدها + خانة الاسم جوه الخريطة
function addNewLoc(){
  openMapPicker(null, function(name, lat, lng){
    var list = getMyLocs(); list.push({name:name, lat:lat, lng:lng});
    saveLocs(list); renderAccountLocs(); toast('تمت إضافة '+name);
  });
}
// 2 - تعديل: الخريطة تفتح لوحدها على مكانه القديم + الاسم القديم مكتوب
function editLoc(i){
  var list = getMyLocs(); var old = list[i];
  openMapPicker(old, function(name, lat, lng){
    list[i] = {name:name, lat:lat, lng:lng};
    saveLocs(list); renderAccountLocs(); toast('تم التعديل ✅');
  });
}
// 3 - تسجيل جديد: خانة اللوكيشن ظاهرة قبل الحفظ
function pickRegLoc(){
  openMapPicker(_regLoc, function(name, lat, lng){
    _regLoc = {name:name, lat:lat, lng:lng};
    var el = document.getElementById('regLocLabel');
    if(el){ el.textContent = '📍 ' + name + ' - ' + lat.toFixed(5) + ', ' + lng.toFixed(5); el.style.color = '#0a7'; }
    toast('تم اختيار موقعك 📍');
  });
}
function showRegister(){
  _regLoc = null;
  var html = topBar(t('account')) + '<div class="card"><h3>📝 تسجيل جديد</h3>'
    + '<div class="row"><input id="ac_name" placeholder="الاسم"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_phone" placeholder="رقم الجوال"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_email" placeholder="الايميل"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_pass" type="password" placeholder="كلمة السر"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_addr" placeholder="العنوان"></div>'
    + '<div class="row" style="margin-top:8px"><input id="ac_city" placeholder="المدينة"></div>'
    + '<div style="margin-top:12px;background:#f0f7ff;border:1px dashed #2a7ae2;border-radius:10px;padding:10px">'
    + '<b>📍 اللوكيشن</b><br>'
    + '<div id="regLocLabel" style="font-size:13px;color:#c00;margin:6px 0">⚠️ لسه ماخترتش موقعك</div>'
    + '<button class="outline" onclick="pickRegLoc()" style="width:100%">📍 اختر موقعك من الخريطة</button>'
    + '</div>'
    + '<div class="row" style="margin-top:10px"><button onclick="saveAccount()">حفظ ✅</button> <button class="outline" onclick="drawAccount()">رجوع</button></div></div>';
  document.getElementById('app').innerHTML = html;
}
// لو داس حفظ من غير لوكيشن، الخريطة تفتح لوحدها
var _oldSaveAccount2 = saveAccount;
var _savingReg = false;
saveAccount = function(){
  if(!_regLoc && !_savingReg && document.getElementById('regLocLabel')){
    var n = document.getElementById('ac_name');
    var p = document.getElementById('ac_phone');
    if(!n || !n.value.trim() || !p || !p.value.trim()){ alert('اكتب الاسم والجوال الأول'); return; }
    _savingReg = true;
    openMapPicker(null, function(name, lat, lng){
      _regLoc = {name:name, lat:lat, lng:lng};
      _savingReg = false;
      saveAccount();
    });
    return;
  }
  _oldSaveAccount2();
  if(_regLoc){
    var list = getMyLocs();
    var exists = false;
    for(var i=0;i<list.length;i++){ if(list[i].lat===_regLoc.lat && list[i].lng===_regLoc.lng) exists=true; }
    if(!exists){ list.push(_regLoc); saveLocs(list); }
    _regLoc = null;
  }
  _savingReg = false;
};
window.openMapPicker = openMapPicker;
window.confirmMapPick = confirmMapPick;
window.closeMapPick = closeMapPick;
window.useMyGPSInPicker = useMyGPSInPicker;
window.addNewLoc = addNewLoc;
window.editLoc = editLoc;
window.pickRegLoc = pickRegLoc;
window.showRegister = showRegister;
window.saveAccount = saveAccount;
window.drawAccount = drawAccount;
  var moreObs = null;
function watchMore() {
  var m = document.getElementById('more'); if (!m) return;
  if (moreObs) moreObs.disconnect();
  moreObs = new IntersectionObserver(function(entries) {
    if (!entries[0].isIntersecting) return;
    moreObs.disconnect();
    ST.shown += 20;
    drawGrid();
    watchMore();
  }, { rootMargin: '500px' });
  moreObs.observe(m);
}
})();
