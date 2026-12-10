'use strict';
/* Sample catalog for a pharmacy / personal-care store. Replace it from the admin app.
   The labels on the sample products are only examples: attach a claim (halal, dermatologist tested, ...) only when it is true for your product. */
const T = (en, ar) => ({ en, ar });
const D = (ke, ka, ve, va) => ({ k: T(ke, ka), v: T(ve, va) });
const SEED_VERSION = 4;
function catalog() {
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const P = (id, cat, icon, price, stock, nameEn, nameAr, descEn, descAr, brandEn, brandAr, labels, details) =>
    ({ id, cat, icon, price, stock, sku: id.replace('p-', '').toUpperCase(), brand: T(brandEn, brandAr), name: T(nameEn, nameAr), desc: T(descEn, descAr), labels: labels || [], details: details || [], active: true, image: '', createdAt: Date.now() });
  return {
    categories: [
   { id: 'pills', name: T('Pills', 'حبوب'), icon: '💊', sort: 1 },
{ id: 'syrup', name: T('Syrup', 'شراب'), icon: '🥤', sort: 2 },
{ id: 'cream', name: T('Cream', 'كريم'), icon: '🧴', sort: 3 },
      { id: 'meds', name: T('Medicines (OTC)', 'أدوية بدون وصفة'), icon: '💊', sort: 4 },
      { id: 'vitamins', name: T('Vitamins & Supplements', 'فيتامينات ومكملات'), icon: '🍊', sort: 5 },
      { id: 'skin', name: T('Skin Care', 'العناية بالبشرة'), icon: '🧴', sort: 6 },
      { id: 'hair', name: T('Hair Care', 'العناية بالشعر'), icon: '💇', sort: 7 },
      { id: 'makeup', name: T('Makeup', 'المكياج'), icon: '💄', sort: 8 },
      { id: 'fragrance', name: T('Fragrance', 'العطور'), icon: '🌸', sort: 9 },
      { id: 'baby', name: T('Baby Care', 'العناية بالطفل'), icon: '👶', sort: 10 },
      { id: 'oral', name: T('Oral Care', 'العناية بالفم'), icon: '🪥', sort: 11 },
      { id: 'firstaid', name: T('First Aid', 'الإسعافات الأولية'), icon: '🩹', sort: 12 },
      { id: 'devices', name: T('Medical Devices', 'أجهزة طبية'), icon: '🩺', sort: 13 },
      { id: 'hygiene', name: T('Personal Hygiene', 'النظافة الشخصية'), icon: '🧼', sort: 14 }
    ],
    labels: [
      { id: 'otc', icon: '💊', name: T('OTC medicine', 'دواء بدون وصفة'), color: 'blue' },
      { id: 'advice', icon: '🧑‍⚕️', name: T('Ask your pharmacist', 'استشر الصيدلي'), color: 'amber' },
      { id: 'sfda', icon: '✅', name: T('SFDA registered', 'مسجل لدى هيئة الغذاء والدواء'), color: 'green' },
      { id: 'derm', icon: '🩺', name: T('Dermatologist tested', 'مُختبَر جلديًا'), color: 'blue' },
      { id: 'hypo', icon: '💧', name: T('Hypoallergenic', 'قليل الحساسية'), color: 'blue' },
      { id: 'fragfree', icon: '🚫', name: T('Fragrance free', 'خالٍ من العطور'), color: 'gray' },
      { id: 'alcfree', icon: '❎', name: T('Alcohol free', 'خالٍ من الكحول'), color: 'gray' },
      { id: 'vegan', icon: '🌱', name: T('Vegan', 'نباتي'), color: 'green' },
      { id: 'cruelty', icon: '🐰', name: T('Cruelty free', 'غير مُختبَر على الحيوان'), color: 'pink' },
      { id: 'natural', icon: '🌿', name: T('Natural ingredients', 'مكونات طبيعية'), color: 'green' },
      { id: 'halal', icon: '🕌', name: T('Halal certified', 'حلال'), color: 'green' },
      { id: 'spf', icon: '☀️', name: T('Sun protection', 'حماية من الشمس'), color: 'amber' },
      { id: 'baby', icon: '👼', name: T('Safe for babies', 'آمن للأطفال'), color: 'pink' },
      { id: 'cool', icon: '❄️', name: T('Keep in a cool place', 'يُحفظ في مكان بارد'), color: 'blue' }
    ],
    products: [
     P('p-ronalac1-400', 'baby', '🍼', 41.5, 50, 'Ronalac 1 - 400g', 'رونالاك 1 - 400 جم', 'Infant formula stage 1, 0-6 months.', 'حليب أطفال مرحلة 1، من 0-6 شهور.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '400g', '400 جم')]),
P('p-ronalac1-850', 'baby', '🍼', 86.5, 40, 'Ronalac 1 - 850g', 'رونالاك 1 - 850 جم', 'Infant formula stage 1, 0-6 months.', 'حليب أطفال مرحلة 1، من 0-6 شهور.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '850g', '850 جم')]),
P('p-ronalac1-1700', 'baby', '🍼', 173.5, 30, 'Ronalac 1 - 1700g', 'رونالاك 1 - 1700 جم', 'Infant formula stage 1, 0-6 months, big pack.', 'حليب أطفال مرحلة 1، من 0-6 شهور، عبوة كبيرة.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '1700g', '1700 جم')]),
P('p-ronalac2-400', 'baby', '🍼', 41.5, 50, 'Ronalac 2 - 400g', 'رونالاك 2 - 400 جم', 'Follow-on formula stage 2, 6-12 months.', 'حليب متابعة مرحلة 2، من 6-12 شهر.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '400g', '400 جم')]),
P('p-ronalac2-850', 'baby', '🍼', 86.5, 40, 'Ronalac 2 - 850g', 'رونالاك 2 - 850 جم', 'Follow-on formula stage 2, 6-12 months.', 'حليب متابعة مرحلة 2، من 6-12 شهر.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '850g', '850 جم')]),
P('p-ronalac2-1700', 'baby', '🍼', 173.5, 30, 'Ronalac 2 - 1700g', 'رونالاك 2 - 1700 جم', 'Follow-on formula stage 2, 6-12 months, big pack.', 'حليب متابعة مرحلة 2، من 6-12 شهر، عبوة كبيرة.', 'Ronalac', 'رونالاك', ['baby'], [D('Weight', 'الوزن', '1700g', '1700 جم')]),
P('p-ronagrow-400', 'baby', '🍼', 41.5, 50, 'Ronagrow 3 - 400g', 'روناجرو 3 - 400 جم', 'Growing-up formula Ronagrow 3.', 'حليب نمو روناجرو 3.', 'Ronagrow', 'روناجرو', ['baby'], [D('Weight', 'الوزن', '400g', '400 جم')]),
P('p-ronagrow-850', 'baby', '🍼', 86.5, 40, 'Ronagrow 3 - 850g', 'روناجرو 3 - 850 جم', 'Growing-up formula Ronagrow 3.', 'حليب نمو روناجرو 3.', 'Ronagrow', 'روناجرو', ['baby'], [D('Weight', 'الوزن', '850g', '850 جم')]),
P('p-ronagrow-1700', 'baby', '🍼', 173.5, 30, 'Ronagrow 3 - 1700g', 'روناجرو 3 - 1700 جم', 'Growing-up formula Ronagrow 3, big pack.', 'حليب نمو روناجرو 3، عبوة كبيرة.', 'Ronagrow', 'روناجرو', ['baby'], [D('Weight', 'الوزن', '1700g', '1700 جم')])
    ],
    promotions: [
      { id: 'o-wipes', type: 'bogo', buy: 1, get: 1, productIds: ['p-wipes'], active: true },
      { id: 'o-skin', type: 'percent', value: 20, categoryIds: ['skin'], active: true },
      { id: 'o-paste', type: 'bundle', bundleQty: 3, bundlePrice: 45, productIds: ['p-paste'], active: true },
      { id: 'o-bpm', type: 'amount', value: 15, productIds: ['p-bpm'], active: true },
      { id: 'o-vit', type: 'percent', value: 10, categoryIds: ['vitamins'], active: true }
    ],
    coupons: [
      { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 50, maxDiscount: 40, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'SAVE25', type: 'amount', value: 25, minOrder: 200, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'FREESHIP', type: 'free_shipping', value: 0, minOrder: 0, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'OLD5', type: 'percent', value: 5, minOrder: 0, limit: 0, used: 0, active: true, start: '', end: day(-30) }
    ]
  };
}
module.exports = function seed() { return Object.assign(catalog(), { orders: [] }); };
module.exports.catalog = catalog;
module.exports.SEED_VERSION = SEED_VERSION;
