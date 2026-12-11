if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/admin-sw.js');
}
const firebaseConfig = {
  apiKey: "AIzaSyDq9B1nSUxcekFvpjWPjDBowKgRanlsnLc",
  authDomain: "my-pharmacy-app-52bc0.firebaseapp.com",
  projectId: "my-pharmacy-app-52bc0",
  storageBucket: "my-pharmacy-app-52bc0.firebasestorage.app",
  messagingSenderId: "39307299662",
  appId: "1:39307299662:web:176172da551dfdc407ac1f",
  measurementId: "G-V5JEFMRG2E"
};
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const auth = firebase.auth();
/* Admin panel: orders, products, offers, coupons and settings. */
(function () {
'use strict';
var TX = { en: { login: 'Admin sign in', pw: 'Password', signin: 'Sign in', wrong: 'Wrong password.', out: 'Sign out', orders: 'Orders', products: 'Products', offers: 'Offers', coupons: 'Coupons', settings: 'Settings', save: 'Save', del: 'Delete', edit: 'Edit', add: 'Add', cancel: 'Cancel', saved: 'Saved', err: 'Could not save: ',
  nOrders: 'Orders', nNew: 'New orders', rev: 'Revenue (SAR)', low: 'Low stock', status: 'Status', pay: 'Payment', cust: 'Customer', total: 'Total', none: 'Nothing here yet.', confirmDel: 'Delete this item?',deleteAll: 'Delete All', confirmDeleteAll: 'Are you sure you want to delete ALL products?', confirmDeleteAll2: 'Final confirm: ALL products will be deleted. Continue?', deletedAll: 'All products deleted ✅',
  name: 'Name', desc: 'Description', price: 'Price (SAR, VAT included)', stock: 'Stock', cat: 'Category', icon: 'Emoji icon', image: 'Product image', sku: 'SKU', brand: 'Brand', details: 'Details (one per line: label EN | label AR | value EN | value AR)', active: 'Active',
  type: 'Offer type', percent: 'Percentage discount', amount: 'Amount off per item', bogo: 'Buy X get Y free', bundle: 'Multi-buy price (any N for a price)', value: 'Value', buy: 'Buy (X)', get: 'Get free (Y)', bundleQty: 'Quantity (N)', bundlePrice: 'Price for N (SAR)', products2: 'Products', cats2: 'Categories', start: 'Start date', end: 'End date', label: 'Offer label (optional)',
  code: 'Coupon code', ctype: 'Coupon type',audience: 'Coupon for', forAll: 'Everyone', forOne: 'Specific customer', assignedPhone: 'Customer mobile', assignedEmail: 'Customer email (optional)', free_shipping: 'Free delivery', minOrder: 'Minimum order (SAR)', maxDiscount: 'Max discount (SAR, 0 = none)', limit: 'Usage limit (0 = unlimited)', used: 'Used', store: 'Store name', shipFee: 'Delivery fee (SAR)', freeOver: 'Free delivery over (SAR, 0 = never)', payCash: 'Accept cash on delivery', payVisa: 'Accept Visa', payMada: 'Accept mada',payNetwork: 'Accept network on delivery', newPw: 'New admin password (min 8 characters, leave blank to keep)',
  pending_payment: 'Waiting for payment', new: 'Received', confirmed: 'Confirmed', shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled', pending: 'Pay on delivery', awaiting: 'Awaiting payment', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', lang: 'العربية', provider: 'Card payments run in',
  categories: 'Categories', labels: 'Labels', share: 'Share app', sort: 'Order (number)', color: 'Color', green: 'Green', blue: 'Blue', pink: 'Pink', amber: 'Amber', purple: 'Purple', gray: 'Gray', labelsPick: 'Labels (icons shown on the product)', catHelp: 'Categories group your products. Change the order number to move a category.', labHelp: 'Labels are small icons you attach to products, such as Vegan, Fragrance free or Dermatologist tested. Only attach a label when it is true for the product.',
  shareT: 'Install link for customers', qrHelp: 'Send this link or QR code. On Android the app installs with one tap; on iPhone the page shows two short steps (Apple does not allow one-tap install).', copy: 'Copy link', copied: 'Link copied', shareBtn: 'Share', dlQr: 'Download QR image', openPage: 'Open the install page',
  appName: 'Name shown under the app icon (short, up to 24 characters)', appIcon: 'App icon (any image, any size)', upload: 'Upload icon', removeIcon: 'Remove custom icon', iconNote: 'The name and icon update on phones that already installed the app within about a day. Reinstalling shows them immediately.', iconBad: 'Use any image (PNG, JPG or WEBP), any size. It will fit the icon.',
  cardT: 'Card payments (Visa and mada)', prov_demo: 'Demo: test cards only, no real money', prov_moyasar: 'Moyasar: real Visa and mada payments', keyL: 'Moyasar secret key (sk_live_... or sk_test_...)', keySet: 'A key is saved: ', keyNone: 'No key saved yet.', clearKey: 'Remove the saved key', badKey: 'That does not look like a Moyasar secret key.', envNote: 'This value is set by the server and cannot be changed here.',
  bankT: 'Bank account for receiving card payments', holder: 'Account holder name', bankName: 'Bank name', iban: 'IBAN (SA followed by 22 characters)', swift: 'SWIFT / BIC (optional)', bankNotes: 'Notes (optional)', badIban: 'This IBAN is not valid. Check it and try again.', badSwift: 'The SWIFT code is not valid.',
  bankHelp: 'Visa and mada payments are collected by your payment provider (for example Moyasar) and paid out to your bank account. Register this same IBAN in your provider account. This app keeps a copy for your reference and never shows it to customers.',
  resetCat: 'Reload the pharmacy sample catalog', resetWarn: 'This replaces ALL products, categories, labels, offers and coupons with the sample pharmacy catalog. Orders are kept. Continue?', offlineMsg: 'No internet connection. You cannot save changes until you are online.', adminPw: 'Admin password', deliveryT: 'Delivery zone', storeLoc: 'Pharmacy location', radius: 'Delivery radius (km)', pickOnMap: 'Pick on map', useGPS: 'Use my current location', zoneHelp: 'Pick the pharmacy location on the map and set the radius. Customers outside the radius will see: No delivery to this area.', noDelivery: 'No delivery to this area' },
 ar: { login: 'دخول المدير', pw: 'كلمة المرور', signin: 'دخول', wrong: 'كلمة المرور خاطئة.', out: 'خروج', orders: 'الطلبات', products: 'المنتجات', offers: 'العروض', coupons: 'الكوبونات', settings: 'الإعدادات', save: 'حفظ', del: 'حذف', edit: 'تعديل', add: 'إضافة', cancel: 'إلغاء', saved: 'تم الحفظ', err: 'تعذر الحفظ: ',
  nOrders: 'الطلبات', nNew: 'طلبات جديدة', rev: 'الإيرادات (ر.س)', low: 'مخزون منخفض', status: 'الحالة', pay: 'الدفع', cust: 'العميل', total: 'الإجمالي', none: 'لا يوجد شيء بعد.', confirmDel: 'حذف هذا العنصر؟',deleteAll: 'حذف الكل', confirmDeleteAll: 'متأكد عايز تمسح كل المنتجات؟ العملية دي مش هترجع!', confirmDeleteAll2: 'تأكيد أخير: كل المنتجات هتتمسح. متأكد؟', deletedAll: 'تم مسح كل المنتجات ✅',
  name: 'الاسم', desc: 'الوصف', price: 'السعر (ر.س شامل الضريبة)', stock: 'المخزون', cat: 'التصنيف', icon: 'أيقونة (إيموجي)',image: 'صورة المنتج', sku: 'رمز المنتج', brand: 'العلامة التجارية', details: 'التفاصيل (سطر لكل بند: العنوان EN | العنوان AR | القيمة EN | القيمة AR)', active: 'مفعّل',
  type: 'نوع العرض', percent: 'خصم بنسبة مئوية', amount: 'خصم مبلغ على كل قطعة', bogo: 'اشترِ X واحصل على Y مجانًا', bundle: 'سعر الكمية (أي N بسعر محدد)', value: 'القيمة', buy: 'اشترِ (X)', get: 'مجانًا (Y)', bundleQty: 'الكمية (N)', bundlePrice: 'سعر N قطعة (ر.س)', products2: 'المنتجات', cats2: 'التصنيفات', start: 'تاريخ البداية', end: 'تاريخ النهاية', label: 'عنوان العرض (اختياري)',
  code: 'رمز الكوبون', ctype: 'نوع الكوبون',audience: 'الكوبون لمين؟', forAll: 'للكل', forOne: 'لزبون معين', assignedPhone: 'رقم موبايل الزبون', assignedEmail: 'إيميل الزبون (اختياري)', free_shipping: 'توصيل مجاني', minOrder: 'الحد الأدنى للطلب (ر.س)', maxDiscount: 'أقصى خصم (ر.س، 0 = بلا حد)', limit: 'حد الاستخدام (0 = بلا حد)', used: 'مستخدم', store: 'اسم المتجر', shipFee: 'رسوم التوصيل (ر.س)', freeOver: 'توصيل مجاني فوق (ر.س، 0 = أبدًا)', payCash: 'قبول الدفع عند الاستلام', payVisa: 'قبول فيزا', payMada: 'قبول مدى',payNetwork: 'قبول الدفع شبكة عند التسليم', newPw: 'كلمة مرور جديدة (8 أحرف على الأقل، اتركها فارغة للإبقاء)',
  pending_payment: 'بانتظار الدفع', new: 'تم الاستلام', confirmed: 'تم التأكيد', shipped: 'في الطريق', delivered: 'تم التسليم', cancelled: 'ملغي', pending: 'الدفع عند التسليم', awaiting: 'بانتظار الدفع', paid: 'مدفوع', failed: 'فشل', refunded: 'مسترد', lang: 'English', provider: 'الدفع بالبطاقة يعمل عبر',
  categories: 'التصنيفات', labels: 'الملصقات', share: 'مشاركة التطبيق', sort: 'الترتيب (رقم)', color: 'اللون', green: 'أخضر', blue: 'أزرق', pink: 'وردي', amber: 'كهرماني', purple: 'بنفسجي', gray: 'رمادي', catHelp: 'التصنيفات تجمع منتجاتك. غيّر رقم الترتيب لتحريك التصنيف.', labHelp: 'الملصقات أيقونات صغيرة تضيفها للمنتجات مثل: نباتي، خالٍ من العطور، مُختبَر جلديًا. أضف الملصق فقط إذا كان صحيحًا للمنتج.', labelsPick: 'الملصقات (أيقونات تظهر على المنتج)',
  shareT: 'رابط التثبيت للعملاء', qrHelp: 'أرسل هذا الرابط أو رمز QR. على أندرويد يُثبَّت التطبيق بضغطة واحدة؛ وعلى آيفون تعرض الصفحة خطوتين قصيرتين (آبل لا تسمح بالتثبيت بضغطة واحدة).', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط', shareBtn: 'مشاركة', dlQr: 'تنزيل صورة QR', openPage: 'فتح صفحة التثبيت',
  appName: 'الاسم الذي يظهر تحت أيقونة التطبيق (قصير، حتى 24 حرفًا)', appIcon: 'أيقونة التطبيق (أي صورة، أي مقاس)', upload: 'رفع الأيقونة', removeIcon: 'إزالة الأيقونة المخصصة', iconNote: 'يتحدّث الاسم والأيقونة في الهواتف التي ثبّتت التطبيق خلال نحو يوم. إعادة التثبيت تُظهرهما فورًا.', iconBad: 'استخدم أي صورة (PNG أو JPG أو WEBP)، أي مقاس. هتتظبط على مقاس الأيقونة.',
  cardT: 'الدفع بالبطاقات (فيزا ومدى)', prov_demo: 'تجريبي: بطاقات اختبار فقط بدون أموال حقيقية', prov_moyasar: 'Moyasar: مدفوعات فيزا ومدى حقيقية', keyL: 'المفتاح السري لـ Moyasar ‏(sk_live_... أو sk_test_...)', keySet: 'يوجد مفتاح محفوظ: ', keyNone: 'لا يوجد مفتاح محفوظ بعد.', clearKey: 'إزالة المفتاح المحفوظ', badKey: 'لا يبدو هذا مفتاحًا سريًا صحيحًا لـ Moyasar.', envNote: 'هذه القيمة محددة من الخادم ولا يمكن تغييرها هنا.',
  bankT: 'الحساب البنكي لاستلام مدفوعات البطاقات', holder: 'اسم صاحب الحساب', bankName: 'اسم البنك', iban: 'رقم الآيبان (SA يليه 22 خانة)', swift: 'رمز SWIFT / BIC (اختياري)', bankNotes: 'ملاحظات (اختياري)', badIban: 'رقم الآيبان غير صحيح. راجعه وحاول مجددًا.', badSwift: 'رمز SWIFT غير صحيح.',
  bankHelp: 'يقوم مزوّد الدفع (مثل Moyasar) بتحصيل مدفوعات فيزا ومدى وتحويلها إلى حسابك البنكي. سجّل نفس رقم الآيبان في حسابك لدى المزوّد. يحتفظ التطبيق بنسخة للرجوع إليها ولا يعرضها للعملاء أبدًا.',
  resetCat: 'إعادة تحميل كتالوج الصيدلية التجريبي', resetWarn: 'سيستبدل هذا جميع المنتجات والتصنيفات والملصقات والعروض والكوبونات بالكتالوج التجريبي. تبقى الطلبات. هل تريد المتابعة؟', offlineMsg: 'لا يوجد اتصال بالإنترنت. لا يمكنك حفظ التغييرات إلا عند الاتصال.',adminPw: 'كلمة مرور المدير', deliveryT: 'نطاق التوصيل', storeLoc: 'مكان الصيدلية', radius: 'نطاق التوصيل (بالكيلو)', pickOnMap: 'اختر من الخريطة', useGPS: 'استخدم موقعي الحالي', zoneHelp: 'اختار مكان الصيدلية من الخريطة واكتب النطاق. العميل اللي بره النطاق هيشوف: لا يوجد توصيل لهذه المنطقة.', noDelivery: 'لا يوجد توصيل لهذه المنطقة'} };
var lang = localStorage.getItem('adm-lang') || 'en', token = sessionStorage.getItem('adm-token') || '', tab = 'orders', cats = [], prods = [], labs = [], editing = null;
  var prodPage = 1, PROD_PAGE_SIZE = 20;
var $ = function (s) { return document.querySelector(s); };
function t(k) { return (TX[lang] || TX.en)[k] || TX.en[k] || k; }
function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function bl(o) { return o ? (o[lang] || o.en || o.ar || '') : ''; }
function toast(m) { var el = $('#toast'); el.textContent = m; el.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = ''; }, 2500); }
function api(method, path, body) {
  return fetch('/api/admin/' + path, { method: method, headers: Object.assign({ Authorization: 'Bearer ' + token }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().then(function (j) { if (r.status === 401) { token = ''; sessionStorage.removeItem('adm-token'); draw(); } return { ok: r.ok, status: r.status, json: j }; }); }).catch(function () { toast(t('offlineMsg')); return { ok: false, status: 0, json: { error: 'offline' } }; });
}
function shell(inner) {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var tabs = ['orders', 'products', 'categories', 'labels', 'offers', 'coupons', 'share', 'settings'].map(function (k) { return '<button class="' + (tab === k ? 'on' : '') + '" data-tab="' + k + '">' + t(k) + '</button>'; }).join('');
  $('#app').innerHTML = '<div class="top"><h1>' + e(t('orders') === 'Orders' ? 'Store admin' : 'إدارة المتجر') + '</h1><button class="lang" data-act="lang">' + t('lang') + '</button><button class="outline sm" data-act="out">' + t('out') + '</button></div><div class="tabs">' + tabs + '</div>' + inner;
}
function draw() {
  if (!token) { document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; $('#app').innerHTML = '<div class="card" style="max-width:380px;margin:60px auto"><div class="top"><h2 style="flex:1;margin:0">' + t('login') + '</h2><button class="lang" data-act="lang">' + t('lang') + '</button></div><label>' + t('pw') + '</label><input id="pw" type="password" autocomplete="current-password"><div id="lerr" class="err"></div><button style="width:100%;margin-top:10px" data-act="login">' + t('signin') + '</button></div>'; return; }
  Promise.all([api('GET', 'categories'), api('GET', 'products'), api('GET', 'labels')]).then(function (r) { cats = (r[0].json.items || []).slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); prods = r[1].json.items || []; labs = r[2].json.items || []; ({ orders: drawOrders, products: drawProducts, categories: drawCategories, labels: drawLabels, offers: drawOffers, coupons: drawCoupons, share: drawShare, settings: drawSettings })[tab](); });
}
/* ---- orders ---- */
function drawOrders() {
  Promise.all([api('GET', 'stats'), api('GET', 'orders')]).then(function (r) {
    var s = r[0].json, os = r[1].json.orders || [];
    var stats = '<div class="stats"><div class="k"><b>' + s.orders + '</b>' + t('nOrders') + '</div><div class="k"><b>' + s.newOrders + '</b>' + t('nNew') + '</div><div class="k"><b>' + s.revenue.toFixed(2) + '</b>' + t('rev') + '</div><div class="k"><b>' + s.lowStock + '</b>' + t('low') + '</div></div>';
    var opts = function (cur) { return ['pending_payment', 'new', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(function (k) { return '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + t(k) + '</option>'; }).join(''); };
    var popts = function (cur) { return ['pending', 'awaiting', 'paid', 'failed', 'refunded'].map(function (k) { return '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + t(k) + '</option>'; }).join(''); };
    shell(stats + (os.length ? os.map(function (o) {
      return '<div class="card"><div class="row"><b class="sp">#' + o.no + ' · ' + e(new Date(o.createdAt).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB')) + '</b><b>' + (o.totals?.total || 0).toFixed(2) + ' SAR</b></div>' +
       '<div class="mu">' + t('cust') + ': ' + e(o.customer.name) + ' · <span dir="ltr">' + e(o.customer.phone) + '</span> · ' + e(o.customer.city) + ' - ' + e(o.customer.address) + (o.customer.notes ? ' (' + e(o.customer.notes) + ')' : '') + (function(){ var cu = o.customer || {}; var url = cu.mapsUrl || (cu.lat ? 'https://www.google.com/maps?q=' + cu.lat + ',' + cu.lng : ''); if(!url) return ''; return ' <a href="' + url + '" target="_blank" style="background:#0a7;color:#fff;padding:4px 10px;border-radius:20px;text-decoration:none;font-size:13px">📍 افتح اللوكيشن</a>'; })() + '</div>' +
'<div style="margin-top:10px;border-top:1px dashed #ddd;padding-top:8px"><b>📦 الأصناف:</b>' + (o.items || o.lines || o.products || []).map(function(it){ var nm = typeof it.name === 'object' ? (it.name.ar || it.name.en || '') : (it.name || it.title || it.productName || it.id || ''); var q = it.qty || it.quantity || it.count || 1; var pr = it.price || it.unitPrice || 0; return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0"><span>' + nm + ' × ' + q + '</span><b>' + (pr * q).toFixed(2) + ' SAR</b></div>'; }).join('') + '</div>' + '<div class="two"><div><label>' + t('status') + '</label><select data-order="' + e(o.id) + '" data-f="status">' + opts(o.status) + '</select></div><div><label>' + t('pay') + ' (' + e(o.payment?.method || 'cash') + (o.payment?.last4 ? ' ••••' + e(o.payment?.last4) : '') + ')</label><select data-order="' + e(o.id) + '" data-f="paymentStatus">' + popts(o.payment?.status) + '</select></div></div></div>';
    }).join('') : '<div class="empty">' + t('none') + '</div>'));
  });
}
/* ---- generic form helpers ---- */
function f(label, name, val, type, extra) { return '<label>' + label + '</label><input name="' + name + '" type="' + (type || 'text') + '" value="' + e(val == null ? '' : val) + '" ' + (extra || '') + '>'; }
function ta(label, name, val) { return '<label>' + label + '</label><textarea name="' + name + '">' + e(val || '') + '</textarea>'; }
function sel(label, name, val, opts) { return '<label>' + label + '</label><select name="' + name + '">' + opts.map(function (o) { return '<option value="' + e(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + e(o[1]) + '</option>'; }).join('') + '</select>'; }
function chk(label, name, on) { return '<label class="chk"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>'; }
function pick(label, name, items, cur) { return '<label>' + label + '</label><div class="pick">' + items.map(function (i) { return '<label><input type="checkbox" name="' + name + '" value="' + e(i[0]) + '"' + ((cur || []).indexOf(i[0]) >= 0 ? ' checked' : '') + '>' + e(i[1]) + '</label>'; }).join('') + '</div>'; }
function val(form, n) { var el = form.elements[n]; return el ? el.value : ''; }
function vals(form, n) { return Array.prototype.slice.call(form.querySelectorAll('input[name="' + n + '"]:checked')).map(function (x) { return x.value; }); }
function formWrap(title, inner, id) { return '<div class="card"><h3 style="margin-top:0">' + title + '</h3><form id="ef" autocomplete="off">' + inner + '<div class="row" style="margin-top:12px"><button type="submit">' + t('save') + '</button><button type="button" class="outline" data-act="cancel">' + t('cancel') + '</button></div></form></div>'; }
function saveItem(coll, body, isNew) {
  api(isNew ? 'POST' : 'PUT', coll, body).then(function (r) { if (r.ok) { toast(t('saved')); editing = null; draw(); } else toast(t('err') + (r.json.error || r.status)); });
}
/* ---- products ---- */
function drawProducts() {
  if (editing && editing.coll === 'products') {
    var p = editing.item || { active: true, price: 0, stock: 0, icon: '🛍️' }, isNew = !editing.item;
    var det = (p.details || []).map(function (d) { return [d.k.en, d.k.ar, d.v.en, d.v.ar].join(' | '); }).join('\n');
    shell(formWrap(isNew ? t('add') : t('edit'), (isNew ? f('ID (optional, letters/numbers)', 'id', '') : '<input type="hidden" name="id" value="' + e(p.id) + '">') + '<div class="two">' + f(t('name') + ' EN', 'name_en', (p.name || {}).en) + f(t('name') + ' AR', 'name_ar', (p.name || {}).ar, 'text', 'dir="rtl"') + '</div>' +
      '<div class="two">' + ta(t('desc') + ' EN', 'desc_en', (p.desc || {}).en) + ta(t('desc') + ' AR', 'desc_ar', (p.desc || {}).ar) + '</div><div class="two">' + sel(t('cat'), 'cat', p.cat || '', [['', '—']].concat(cats.map(function (c) { return [c.id, bl(c.name)]; }))) + f(t('icon'), 'icon', p.icon) + '</div>' +
      '<div class="two">' + f(t('price'), 'price', p.price, 'number', 'step="0.01" min="0"') + f(t('stock'), 'stock', p.stock, 'number', 'min="0"') + '</div>' + pick(t('labelsPick'), 'labels', labs.map(function (l) { return [l.id, l.icon + ' ' + bl(l.name)]; }), p.labels) + '<div><label>'+t('image')+'</label><label style="display:flex;align-items:center;justify-content:center;width:110px;height:110px;border:2px dashed #ccc;border-radius:12px;cursor:pointer;overflow:hidden;background:#fafafa"><input type="file" id="prodImgFile" accept="image/*" style="display:none" onchange="var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(e){document.getElementById(\'prodImgVal\').value=e.target.result;var im=document.getElementById(\'prodImgPrev\');im.src=e.target.result;im.style.display=\'block\';document.getElementById(\'prodImgPlus\').style.display=\'none\';};r.readAsDataURL(f);"><span id="prodImgPlus" style="font-size:42px;color:#888">'+(p.image? '✎' : '+')+'</span><img id="prodImgPrev" src="'+(p.image||'')+'" style="width:100%;height:100%;object-fit:cover;display:'+(p.image?'block':'none')+'"></label><input type="hidden" name="image" id="prodImgVal" value="'+(p.image||'').replace(/"/g,'&quot;')+'"></div>' + '<div class="two">' + f(t('sku'), 'sku', p.sku) + f(t('brand') + ' EN', 'brand_en', (p.brand || {}).en) + '</div>' + f(t('brand') + ' AR', 'brand_ar', (p.brand || {}).ar) + ta(t('details'), 'details', det) + chk(t('active'), 'active', p.active !== false)));
    return;
  }
  shell('<div class="row" style="margin-bottom:10px"><div class="sp"></div><button data-act="deleteAll" data-coll="products" style="background:#dc2626;color:#fff;margin-left:8px">🗑️ ' + t('deleteAll') + '</button><button data-act="new" data-coll="products">+ ' + t('add') + '</button></div><div style="overflow-x:auto"><table class="t"><tr><th></th><th>' + t('name') + '</th><th>' + t('price') + '</th><th>' + t('stock') + '</th><th></th></tr>' +
    prods.slice(0, prodPage * PROD_PAGE_SIZE).map(function (p) { return '<tr><td>' + e(p.icon) + '</td><td>' + e(bl(p.name)) + (p.active === false ? ' <span class="mu">(off)</span>' : '') + '</td><td>' + p.price.toFixed(2) + '</td><td' + (p.stock <= 5 ? ' class="bad"' : '') + '>' + p.stock + '</td><td><button class="sm line" data-act="edit" data-coll="products" data-id="' + e(p.id) + '">' + t('edit') + '</button> <button class="sm line" data-act="del" data-coll="products" data-id="' + e(p.id) + '">' + t('del') + '</button></td></tr>'; }).join('') + '</table></div>');
}
/* ---- offers ---- */
var promos = [];
function drawOffers() {
  api('GET', 'promotions').then(function (r) {
    promos = r.json.items || [];
    if (editing && editing.coll === 'promotions') {
      var p = editing.item || { type: 'percent', active: true, productIds: [], categoryIds: [] }, isNew = !editing.item;
      shell(formWrap(isNew ? t('add') : t('edit'), (isNew ? '' : '<input type="hidden" name="id" value="' + e(p.id) + '">') + sel(t('type'), 'type', p.type, [['percent', t('percent')], ['amount', t('amount')], ['bogo', t('bogo')], ['bundle', t('bundle')]]) +
        '<div class="two">' + f(t('value') + ' (% / SAR)', 'value', p.value, 'number', 'step="0.01"') + f(t('bundlePrice'), 'bundlePrice', p.bundlePrice, 'number', 'step="0.01"') + '</div><div class="two">' + f(t('buy'), 'buy', p.buy || 1, 'number', 'min="1"') + f(t('get'), 'get', p.get || 1, 'number', 'min="1"') + '</div>' + f(t('bundleQty'), 'bundleQty', p.bundleQty, 'number', 'min="2"') +
        pick(t('products2'), 'productIds', prods.map(function (x) { return [x.id, bl(x.name)]; }), p.productIds) + pick(t('cats2'), 'categoryIds', cats.map(function (c) { return [c.id, bl(c.name)]; }), p.categoryIds) +
        '<div class="two">' + f(t('start'), 'start', p.start, 'date') + f(t('end'), 'end', p.end, 'date') + '</div><div class="two">' + f(t('label') + ' EN', 'label_en', (p.label || {}).en) + f(t('label') + ' AR', 'label_ar', (p.label || {}).ar) + '</div>' + chk(t('active'), 'active', p.active !== false)));
      return;
    }
    shell('<div class="row" style="margin-bottom:10px"><div class="sp"></div><button data-act="new" data-coll="promotions">+ ' + t('add') + '</button></div>' + (promos.length ? promos.map(function (p) {
      var d = p.type === 'percent' ? p.value + '%' : p.type === 'amount' ? p.value + ' SAR' : p.type === 'bogo' ? p.buy + '+' + p.get : p.bundleQty + ' = ' + p.bundlePrice;
      return '<div class="card"><div class="row"><b class="sp">' + t(p.type) + ' · ' + d + (p.active === false ? ' (off)' : '') + '</b><button class="sm line" data-act="edit" data-coll="promotions" data-id="' + e(p.id) + '">' + t('edit') + '</button><button class="sm line" data-act="del" data-coll="promotions" data-id="' + e(p.id) + '">' + t('del') + '</button></div><div class="mu">' +
        (p.productIds || []).map(function (id) { var x = prods.filter(function (q) { return q.id === id; })[0]; return e(x ? bl(x.name) : id); }).concat((p.categoryIds || []).map(function (id) { var c = cats.filter(function (q) { return q.id === id; })[0]; return '[' + e(c ? bl(c.name) : id) + ']'; })).join(', ') + (p.start || p.end ? ' · ' + e(p.start || '') + ' → ' + e(p.end || '') : '') + '</div></div>';
    }).join('') : '<div class="empty">' + t('none') + '</div>'));
  });
}
/* ---- coupons ---- */
var coupons = [];
function drawCoupons() {
  api('GET', 'coupons').then(function (r) {
    coupons = r.json.items || [];
    if (editing && editing.coll === 'coupons') {
      var c = editing.item || { type: 'percent', active: true }, isNew = !editing.item;
      shell(formWrap(isNew ? t('add') : t('edit'), (isNew ? f(t('code'), 'code', '') : '<input type="hidden" name="code" value="' + e(c.code) + '"><b>' + e(c.code) + '</b>') + sel(t('ctype'), 'type', c.type, [['percent', t('percent')], ['amount', t('amount')], ['free_shipping', t('free_shipping')]]) + '<div class="two">' + f(t('value') + ' (% / SAR)', 'value', c.value, 'number', 'step="0.01"') + f(t('minOrder'), 'minOrder', c.minOrder || 0, 'number', 'step="0.01"') + '</div>' +
        '<div class="two">' + f(t('maxDiscount'), 'maxDiscount', c.maxDiscount || 0, 'number', 'step="0.01"') + f(t('limit'), 'limit', c.limit || 0, 'number', 'min="0"') + '</div><div class="two">' + f(t('start'), 'start', c.start, 'date') + f(t('end'), 'end', c.end, 'date') + '</div>' + chk(t('active'), 'active', c.active !== false) +
  sel(t('audience'), 'audience', c.audience || 'all', [['all', t('forAll')], ['specific', t('forOne')]]) +
  '<div class="two">' + f(t('assignedPhone'), 'assignedPhone', c.assignedPhone || '', 'tel') + f(t('assignedEmail'), 'assignedEmail', c.assignedEmail || '', 'email') + '</div>'));
      return;
    }
    shell('<div class="row" style="margin-bottom:10px"><div class="sp"></div><button data-act="new" data-coll="coupons">+ ' + t('add') + '</button></div>' + (coupons.length ? '<div style="overflow-x:auto"><table class="t"><tr><th>' + t('code') + '</th><th>' + t('ctype') + '</th><th>' + t('value') + '</th><th>' + t('used') + '</th><th>' + t('end') + '</th><th></th></tr>' + coupons.map(function (c) {
      return '<tr><td><b>' + e(c.code) + '</b>' + (c.active === false ? ' <span class="mu">(off)</span>' : '') + '</td><td>' + t(c.type) + '</td><td>' + (c.type === 'free_shipping' ? '—' : c.value + (c.type === 'percent' ? '%' : ' SAR')) + '</td><td>' + (c.used || 0) + (c.limit ? ' / ' + c.limit : '') + '</td><td>' + e(c.end || '') + '</td><td><button class="sm line" data-act="edit" data-coll="coupons" data-id="' + e(c.code) + '">' + t('edit') + '</button> <button class="sm line" data-act="del" data-coll="coupons" data-id="' + e(c.code) + '">' + t('del') + '</button></td></tr>'; }).join('') + '</table></div>' : '<div class="empty">' + t('none') + '</div>'));
  });
}
/* ---- categories and labels ---- */
function drawCategories() {
  if (editing && editing.coll === 'categories') {
    var c = editing.item || { sort: cats.length + 1 }, isNew = !editing.item;
    shell(formWrap(isNew ? t('add') : t('edit'), (isNew ? '' : '<input type="hidden" name="id" value="' + e(c.id) + '">') + '<div class="two">' + f(t('name') + ' EN', 'name_en', (c.name || {}).en) + f(t('name') + ' AR', 'name_ar', (c.name || {}).ar, 'text', 'dir="rtl"') + '</div><div class="two">' + f(t('icon'), 'icon', c.icon) + f(t('sort'), 'sort', c.sort, 'number', 'step="1"') + '</div>'));
    return;
  }
  shell('<p class="mu">' + t('catHelp') + '</p><div class="row" style="margin-bottom:10px"><div class="sp"></div><button data-act="new" data-coll="categories">+ ' + t('add') + '</button></div>' + (cats.length ? '<div style="overflow-x:auto"><table class="t"><tr><th></th><th>' + t('name') + '</th><th>' + t('sort') + '</th><th></th></tr>' + cats.map(function (c) {
    var n = prods.filter(function (p) { return p.cat === c.id; }).length;
    return '<tr><td style="font-size:22px">' + e(c.icon) + '</td><td>' + e(bl(c.name)) + ' <span class="mu">(' + n + ')</span></td><td>' + (c.sort || '') + '</td><td><button class="sm line" data-act="edit" data-coll="categories" data-id="' + e(c.id) + '">' + t('edit') + '</button> <button class="sm line" data-act="del" data-coll="categories" data-id="' + e(c.id) + '">' + t('del') + '</button></td></tr>'; }).join('') + '</table></div>' : '<div class="empty">' + t('none') + '</div>'));
}
function drawLabels() {
  if (editing && editing.coll === 'labels') {
    var l = editing.item || { color: 'green' }, isNew = !editing.item;
    shell(formWrap(isNew ? t('add') : t('edit'), (isNew ? '' : '<input type="hidden" name="id" value="' + e(l.id) + '">') + '<div class="two">' + f(t('name') + ' EN', 'name_en', (l.name || {}).en) + f(t('name') + ' AR', 'name_ar', (l.name || {}).ar, 'text', 'dir="rtl"') + '</div><div class="two">' + f(t('icon'), 'icon', l.icon) +
      sel(t('color'), 'color', l.color, ['green', 'blue', 'pink', 'amber', 'purple', 'gray'].map(function (c) { return [c, t(c)]; })) + '</div>'));
    return;
  }
  shell('<p class="mu">' + t('labHelp') + '</p><div class="row" style="margin-bottom:10px"><div class="sp"></div><button data-act="new" data-coll="labels">+ ' + t('add') + '</button></div>' + (labs.length ? '<div class="card">' + labs.map(function (l) {
    var n = prods.filter(function (p) { return (p.labels || []).indexOf(l.id) >= 0; }).length;
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span class="lc c-' + e(l.color) + '" style="font-size:15px">' + e(l.icon) + ' ' + e(bl(l.name)) + '</span><span class="mu sp">(' + n + ')</span><button class="sm line" data-act="edit" data-coll="labels" data-id="' + e(l.id) + '">' + t('edit') + '</button><button class="sm line" data-act="del" data-coll="labels" data-id="' + e(l.id) + '">' + t('del') + '</button></div>'; }).join('') + '</div>' : '<div class="empty">' + t('none') + '</div>'));
}
/* ---- share: link and QR code that installs the app ---- */
function qrSvg(text) {
  var q, n; for (n = 3; n <= 20; n++) { try { q = new QRLib(n, 0); q.addData(text); q.make(); break; } catch (x) { q = null; } }
  if (!q) return ''; var c = q.getModuleCount(), d = '', r, k;
  for (r = 0; r < c; r++) for (k = 0; k < c; k++) if (q.isDark(r, k)) d += 'M' + (k + 4) + ' ' + (r + 4) + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (c + 8) + ' ' + (c + 8) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}
function installUrl() { return location.origin + '/install'; }
function drawShare() {
  var u = installUrl();
  shell('<div class="card qrbox"><h3 style="margin-top:0">' + t('shareT') + '</h3><div id="qrs">' + qrSvg(u) + '</div><p class="mu">' + t('qrHelp') + '</p><input id="lnk" readonly value="' + e(u) + '" dir="ltr"><div class="row" style="margin-top:10px;flex-wrap:wrap"><button data-act="copylink">' + t('copy') + '</button><button class="outline" data-act="sharelink">' + t('shareBtn') + '</button><button class="outline" data-act="dlqr">' + t('dlQr') + '</button></div><p><a href="' + e(u) + '" target="_blank" rel="noopener">' + t('openPage') + '</a></p></div>');
}
/* ---- settings ---- */
function drawSettings() {
  api('GET', 'settings').then(function (r) {
    var s = r.json, b = s.bank || {}, pv = s.provider || 'demo';
    shell('<form id="sf" autocomplete="off"><div class="card"><h3 style="margin-top:0">' + t('store') + '</h3><div class="two">' + f(t('store') + ' EN', 'sn_en', (s.storeName || {}).en) + f(t('store') + ' AR', 'sn_ar', (s.storeName || {}).ar, 'text', 'dir="rtl"') + '</div>' +
      f(t('appName'), 'appName', s.appName || '', 'text', 'maxlength="24"') + '<div class="two">' + f(t('shipFee'), 'shippingFee', s.shippingFee, 'number', 'step="0.01" min="0"')+ '<h3 style="margin-top:0">' + t('deliveryT') + '</h3><div class="two">' + f(t('storeLoc'), 'deliveryZoneLat', (s.deliveryZone||{}).lat, 'number', 'step="any"') + f(t('radius'), 'deliveryZoneRadius', (s.deliveryZone||{}).radiusKm, 'number', 'step="0.1" min="0"') + '</div><div id="zoneMap" style="height:260px;border:1px solid #ddd;border-radius:8px;margin:8px 0"></div><div class="two"><button type="button" id="pickBtn">' + t('pickOnMap') + '</button><button type="button" id="gpsBtn">' + t('useGPS') + '</button></div><p class="mu">' + t('zoneHelp') + '</p><input type="hidden" id="deliveryZoneLng" value="' + ((s.deliveryZone||{}).lng||'') + '">' + f(t('freeOver'), 'freeShippingOver', s.freeShippingOver, 'number', 'step="0.01" min="0"') + '</div></div>' +
      '<div class="card"><h3 style="margin-top:0">' + t('cardT') + '</h3>' + chk(t('payCash'), 'payCash', s.payCash) + chk(t('payVisa'), 'payVisa', s.payVisa) + chk(t('payMada'), 'payMada', s.payMada) + chk(t('payNetwork'), 'payNetwork', s.payNetwork) +
      (s.providerFromEnv ? '<div class="off">' + t('provider') + ': <b>' + e(pv) + '</b> (' + t('envNote') + ')</div>' : sel(t('provider'), 'paymentProvider', pv, [['demo', t('prov_demo')], ['moyasar', t('prov_moyasar')]])) +
      '<div class="mu" style="margin:8px 2px">' + (s.moyasarKeySet ? t('keySet') + '<b dir="ltr">' + e(s.moyasarKeyHint) + '</b>' : t('keyNone')) + (s.keyFromEnv ? ' (' + t('envNote') + ')' : '') + '</div>' + (s.keyFromEnv ? '' : f(t('keyL'), 'moyasarKey', '', 'password', 'autocomplete="new-password" dir="ltr"') + (s.moyasarKeySet ? chk(t('clearKey'), 'clearKey', false) : '')) + '</div>' +
      '<div class="card"><h3 style="margin-top:0">' + t('bankT') + '</h3><div class="off">' + t('bankHelp') + '</div>' + f(t('holder'), 'bk_holder', b.holder) + '<div class="two">' + f(t('bankName'), 'bk_bank', b.bankName) + f(t('swift'), 'bk_swift', b.swift, 'text', 'dir="ltr"') + '</div>' + f(t('iban'), 'bk_iban', b.iban, 'text', 'dir="ltr" placeholder="SA00 0000 0000 0000 0000 0000" maxlength="34"') + ta(t('bankNotes'), 'bk_notes', b.notes) + '</div>' +
      '<div class="card"><h3 style="margin-top:0">' + t('adminPw') + '</h3>' + f(t('newPw'), 'newPassword', '', 'password', 'autocomplete="new-password"') + '</div><button type="submit" style="width:100%;font-size:17px;padding:14px">' + t('save') + '</button></form>' +
      '<div class="card" style="margin-top:12px"><h3 style="margin-top:0">' + t('appIcon') + '</h3><img class="prev" id="iprev" src="/icons/app-192.png?v=' + (s.iconVer || 0) + '" alt=""><input id="iconf" type="file" accept="image/*" style="width:auto"><div class="row" style="margin-top:8px"><button class="outline sm" data-act="rmicon">' + t('removeIcon') + '</button></div><p class="mu">' + t('iconNote') + '</p></div>' +
      '<div class="card"><button class="outline" data-act="resetcat">' + t('resetCat') + '</button></div>');
    initZoneMap();
  });
}
  function initZoneMap() {
  var mapEl = document.getElementById('zoneMap'); if (!mapEl) return;
 var latEl = document.querySelector('[name="deliveryZoneLat"]'), lngEl = document.getElementById('deliveryZoneLng'), radEl = document.querySelector('[name="deliveryZoneRadius"]');
    if(!latEl || !lngEl || !radEl) return;
  function loadLeaflet(cb) {
    if (window.L) return cb();
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'leaflet.css'; document.head.appendChild(l);
    var s = document.createElement('script'); s.src = 'leaflet.js'; s.onload = cb; document.head.appendChild(s);
  }
  loadLeaflet(function () {
    var lat = parseFloat(latEl.value) || 26.5, lng = parseFloat(lngEl.value) || 44.0, rad = parseFloat(radEl.value) || 5;
    var map = L.map(mapEl).setView([lat, lng], 13);
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }).addTo(map);
var redPin = L.divIcon({ className: '', html: '<div style="width:24px;height:24px;background:#e11d48;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>', iconSize: [24, 24], iconAnchor: [12, 12] });
var marker = L.marker([lat, lng], { draggable: true, icon: redPin }).addTo(map);
    var circle = L.circle([lat, lng], { radius: rad * 1000, color: '#e11d48', fillOpacity: 0.12 }).addTo(map);
    function setPos(la, ln) { latEl.value = la.toFixed(6); lngEl.value = ln.toFixed(6); marker.setLatLng([la, ln]); circle.setLatLng([la, ln]); }
    map.on('click', function (e) { setPos(e.latlng.lat, e.latlng.lng); });
    marker.on('dragend', function () { var p = marker.getLatLng(); setPos(p.lat, p.lng); });
    radEl.addEventListener('input', function () { circle.setRadius((parseFloat(radEl.value) || 0) * 1000); });
    var gpsBtn = document.getElementById('gpsBtn'); if (gpsBtn) gpsBtn.onclick = function () { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { map.setView([p.coords.latitude, p.coords.longitude], 15); setPos(p.coords.latitude, p.coords.longitude); }); };
    var pickBtn = document.getElementById('pickBtn'); if (pickBtn) pickBtn.onclick = function () { mapEl.scrollIntoView({ behavior: 'smooth' }); };
    setTimeout(function () { map.invalidateSize(); }, 100);
  });
}
/* ---- events ---- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act],[data-tab]'); if (!el) return;
  if (el.hasAttribute('data-tab')) { tab = el.getAttribute('data-tab'); editing = null; draw(); return; }
  var act = el.getAttribute('data-act'), coll = el.getAttribute('data-coll'), id = el.getAttribute('data-id');
  if (act === 'loadMoreProds') { prodPage++; drawProducts(); return; }
  if (act === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('adm-lang', lang); draw(); return; }
  if (act === 'out') { token = ''; sessionStorage.removeItem('adm-token'); draw(); return; }
  if (act === 'login') { fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) }).then(function (r) { return r.json().then(function (j) { if (r.ok) { token = j.token; sessionStorage.setItem('adm-token', token); draw(); } else $('#lerr').textContent = t('wrong'); }); }); return; }
  if (act === 'copylink') { var inp = $('#lnk'); inp.select(); try { navigator.clipboard.writeText(inp.value).then(function () { toast(t('copied')); }, function () { document.execCommand('copy'); toast(t('copied')); }); } catch (x) { document.execCommand('copy'); toast(t('copied')); } return; }
  if (act === 'sharelink') { if (navigator.share) navigator.share({ title: document.title, url: installUrl() }).catch(function () {}); else { $('#lnk').select(); toast(t('copy')); } return; }
  if (act === 'dlqr') { var img = new Image(), svg = qrSvg(installUrl()); img.onload = function () { var cv = document.createElement('canvas'); cv.width = cv.height = 1000; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false; cx.drawImage(img, 0, 0, 1000, 1000); cv.toBlob(function (bl2) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl2); a.download = 'store-install-qr.png'; document.body.appendChild(a); a.click(); a.remove(); }, 'image/png'); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="1000" height="1000" ')); return; }
  if (act === 'rmicon') { api('DELETE', 'icon').then(function () { toast(t('saved')); draw(); }); return; }
  if (act === 'resetcat') { if (confirm(t('resetWarn'))) api('POST', 'reset-catalog', {}).then(function () { toast(t('saved')); draw(); }); return; }
  if (act === 'new') { editing = { coll: coll, item: null }; draw(); return; }
  if (act === 'cancel') { editing = null; draw(); return; }
  var src = { products: prods, promotions: promos, coupons: coupons, categories: cats, labels: labs }[coll];
  if (act === 'edit') { editing = { coll: coll, item: (src || []).filter(function (x) { return (x.id || x.code) === id; })[0] }; draw(); return; }
  if (act === 'del') { if (confirm(t('confirmDel'))) api('DELETE', coll + '/' + encodeURIComponent(id)).then(function () { draw(); }); return; }
 if (act === 'deleteAll') { if (!confirm(t('confirmDeleteAll'))) return; if (!confirm(t('confirmDeleteAll2'))) return; var list = prods.slice(); var i = 0; function nextDel(){ if(i >= list.length){ toast(t('deletedAll')); draw(); return; } var pid = list[i++].id; api('DELETE', 'products/' + encodeURIComponent(pid)).then(function(){ nextDel(); }); } if(list.length === 0){ toast(t('deletedAll')); draw(); } else { nextDel(); } return; } 

});
document.addEventListener('change', function (ev) {
  var el = ev.target;
 if (el.id === 'iconf' && el.files && el.files[0]) { var fl = el.files[0], rd = new FileReader(); rd.onload = function () { var img = new Image(); img.onload = function () { var cv = document.createElement('canvas'); cv.width = cv.height = 512; var cx = cv.getContext('2d'); cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, 512, 512); var s = Math.min(512 / img.width, 512 / img.height), w = img.width * s, h = img.height * s; cx.drawImage(img, (512 - w) / 2, (512 - h) / 2, w, h); api('POST', 'icon', { data: cv.toDataURL('image/png') }).then(function (r) { toast(r.ok ? t('saved') : t('iconBad')); if (r.ok) draw(); }); }; img.src = rd.result; }; rd.readAsDataURL(fl); return; }
  if (!el.hasAttribute('data-order')) return;
  var b = {}; b[el.getAttribute('data-f')] = el.value; api('PATCH', 'orders/' + el.getAttribute('data-order'), b).then(function (r) { toast(r.ok ? t('saved') : t('err') + (r.json.error || '')); drawOrders(); });
});
document.addEventListener('submit', function (ev) {
  ev.preventDefault(); var form = ev.target;
  if (form.getAttribute('id') === 'sf') {
    var body = { storeName: { en: val(form, 'sn_en'), ar: val(form, 'sn_ar') }, appName: val(form, 'appName'), shippingFee: val(form, 'shippingFee'),deliveryZone: { lat: parseFloat(val(form, 'deliveryZoneLat')) || null, lng: parseFloat(val(form, 'deliveryZoneLng')) || null, radiusKm: parseFloat(val(form, 'deliveryZoneRadius')) || 0 }, freeShippingOver: val(form, 'freeShippingOver'), payCash: form.elements.payCash.checked, payVisa: form.elements.payVisa.checked, payMada: form.elements.payMada.checked,payNetwork: form.elements.payNetwork.checked, newPassword: val(form, 'newPassword'),
      bank: { holder: val(form, 'bk_holder'), bankName: val(form, 'bk_bank'), iban: val(form, 'bk_iban'), swift: val(form, 'bk_swift'), notes: val(form, 'bk_notes') } };
    if (form.elements.paymentProvider) body.paymentProvider = val(form, 'paymentProvider');
    if (form.elements.moyasarKey && val(form, 'moyasarKey').trim()) body.moyasarKey = val(form, 'moyasarKey').trim();
    if (form.elements.clearKey && form.elements.clearKey.checked) body.clearMoyasarKey = true;
    api('POST', 'settings', body).then(function (r) { var er = r.json.error; toast(r.ok ? t('saved') : er === 'iban' ? t('badIban') : er === 'swift' ? t('badSwift') : er === 'key' ? t('badKey') : t('err') + (er || '')); if (r.ok) draw(); }); return; }
  if (form.getAttribute('id') !== 'ef') return; var c = editing.coll, isNew = !editing.item, v = function (n) { return val(form, n); }, b = {};
  if (c === 'products') b = { id: v('id'), name: { en: v('name_en'), ar: v('name_ar') }, desc: { en: v('desc_en'), ar: v('desc_ar') }, cat: v('cat'), icon: v('icon'), price: v('price'), stock: v('stock'), image: v('image'), labels: vals(form, 'labels'), sku: v('sku'), brand: { en: v('brand_en'), ar: v('brand_ar') }, active: form.elements.active.checked,
    details: v('details').split('\n').map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); return { k: { en: p[0] || '', ar: p[1] || '' }, v: { en: p[2] || '', ar: p[3] || '' } }; }).filter(function (d) { return d.k.en || d.k.ar; }) };
  if (c === 'categories') b = { id: v('id'), name: { en: v('name_en'), ar: v('name_ar') }, icon: v('icon'), sort: v('sort') };
  if (c === 'labels') b = { id: v('id'), name: { en: v('name_en'), ar: v('name_ar') }, icon: v('icon'), color: v('color') };
  if (c === 'promotions') b = { id: v('id'), type: v('type'), value: v('value'), bundlePrice: v('bundlePrice'), buy: v('buy'), get: v('get'), bundleQty: v('bundleQty'), productIds: vals(form, 'productIds'), categoryIds: vals(form, 'categoryIds'), start: v('start'), end: v('end'), label: { en: v('label_en'), ar: v('label_ar') }, active: form.elements.active.checked };
  if (c === 'coupons') b = { code: v('code'), type: v('type'), value: v('value'), minOrder: v('minOrder'), maxDiscount: v('maxDiscount'), limit: v('limit'), start: v('start'), end: v('end'), active: form.elements.active.checked, audience: v('audience'), assignedPhone: v('assignedPhone'), assignedEmail: v('assignedEmail') };
  saveItem(c, b, isNew);
});
document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id === 'pw') { ev.preventDefault(); document.querySelector('[data-act=login]').click(); } });
draw();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.getRegistrations().then(function(regs){
    regs.forEach(function(r){
      if (r.active && r.active.scriptURL.indexOf('admin-sw.js') !== -1) { r.unregister(); }
    });
  }).catch(function(){});
}
})();
// ===== Notifications =====
const notifBtn = document.getElementById('notifBtn');
const notifStatus = document.getElementById('notifStatus');

if (notifBtn) {
  notifBtn.addEventListener('click', async () => {
    try {
      const messaging = firebase.messaging();
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        notifStatus.textContent = 'تم رفض الإذن';
        return;
      }
let registration = await navigator.serviceWorker.getRegistration('/');
if (!registration || !registration.active || registration.active.scriptURL.indexOf('firebase-messaging-sw.js') === -1) {
  registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
}
      const token = await messaging.getToken({
vapidKey: 'BJ4du-hPsv9GsvzOdU52j66bNwWsECAqN3Tr4dIzFQaGsGj9k9dCosjPpMqNSiiEPnLuHl3oxuGUDpQ613loVsk',
     serviceWorkerRegistration: registration
});
      console.log('FCM Token:', token);
      if (token) {
        await db.collection('adminTokens').doc('admin1').set({ token: token, updatedAt: new Date() });
        notifStatus.textContent = 'تم تفعيل الإشعارات بنجاح ✅';
        notifStatus.style.color = 'green';
      }
    } catch (e) {
      console.error(e);
      notifStatus.textContent = 'حصل خطأ: ' + e.message;
    }
      });
  window.addEventListener('scroll', function(){ if(tab !== 'products' || editing) return; if((window.innerHeight + window.scrollY) >= (document.body.scrollHeight - 600)){ if(prodPage * PROD_PAGE_SIZE < prods.length){ prodPage++; drawProducts(); } } });
}
