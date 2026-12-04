'use strict';
/* Sample data created the first time the server starts. Replace it from the admin panel (/admin). */
const T = (en, ar) => ({ en, ar });
module.exports = function seed() {
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  return {
    categories: [
      { id: 'dates', name: T('Dates & Coffee', 'تمور وقهوة'), icon: '🌴' },
      { id: 'drinks', name: T('Drinks', 'مشروبات'), icon: '🥤' },
      { id: 'snacks', name: T('Snacks', 'وجبات خفيفة'), icon: '🍫' },
      { id: 'home', name: T('Home', 'المنزل'), icon: '🏠' },
      { id: 'tech', name: T('Electronics', 'إلكترونيات'), icon: '🎧' },
      { id: 'fashion', name: T('Fashion', 'أزياء'), icon: '👕' }
    ],
    products: [
      { id: 'p-ajwa', cat: 'dates', icon: '🌴', price: 85, stock: 40, sku: 'DT-001', brand: T('Madinah Farms', 'مزارع المدينة'),
        name: T('Ajwa Dates 500g', 'تمر عجوة 500 جم'), desc: T('Premium Ajwa dates from Madinah, soft and naturally sweet.', 'تمر عجوة فاخر من المدينة المنورة، طري وحلاوته طبيعية.'),
        details: [{ k: T('Weight', 'الوزن'), v: T('500 g', '500 جم') }, { k: T('Origin', 'المنشأ'), v: T('Saudi Arabia', 'المملكة العربية السعودية') }] },
      { id: 'p-coffee', cat: 'dates', icon: '☕', price: 48, stock: 60, sku: 'CF-002', brand: T('Najd Roasters', 'محمصة نجد'),
        name: T('Saudi Coffee with Cardamom 250g', 'قهوة سعودية بالهيل 250 جم'), desc: T('Lightly roasted Arabic coffee blended with fresh cardamom.', 'قهوة عربية محمصة خفيفة مع الهيل الطازج.'),
        details: [{ k: T('Weight', 'الوزن'), v: T('250 g', '250 جم') }, { k: T('Roast', 'التحميص'), v: T('Light', 'خفيف') }] },
      { id: 'p-water', cat: 'drinks', icon: '💧', price: 12, stock: 200, sku: 'DR-003', brand: T('Aqua', 'أكوا'),
        name: T('Mineral Water 12 x 330ml', 'مياه معدنية 12 × 330 مل'), desc: T('Natural mineral water, pack of 12 small bottles.', 'مياه معدنية طبيعية، عبوة من 12 قارورة صغيرة.'),
        details: [{ k: T('Pack', 'العبوة'), v: T('12 bottles', '12 قارورة') }] },
      { id: 'p-juice', cat: 'drinks', icon: '🧃', price: 7.5, stock: 120, sku: 'DR-004', brand: T('Fresh Co', 'فريش'),
        name: T('Orange Juice 1L', 'عصير برتقال 1 لتر'), desc: T('100% orange juice, no added sugar.', 'عصير برتقال 100% بدون سكر مضاف.'), details: [{ k: T('Volume', 'الحجم'), v: T('1 L', '1 لتر') }] },
      { id: 'p-choc', cat: 'snacks', icon: '🍫', price: 9, stock: 150, sku: 'SN-005', brand: T('Sweet Land', 'سويت لاند'),
        name: T('Milk Chocolate Bar', 'لوح شوكولاتة بالحليب'), desc: T('Creamy milk chocolate bar, 100 g.', 'لوح شوكولاتة بالحليب كريمي، 100 جم.'), details: [{ k: T('Weight', 'الوزن'), v: T('100 g', '100 جم') }] },
      { id: 'p-nuts', cat: 'snacks', icon: '🥜', price: 32, stock: 5, sku: 'SN-006', brand: T('Nut House', 'بيت المكسرات'),
        name: T('Mixed Roasted Nuts 400g', 'مكسرات مشكلة محمصة 400 جم'), desc: T('A salted mix of almonds, cashews and pistachios.', 'خليط مملح من اللوز والكاجو والفستق.'), details: [{ k: T('Weight', 'الوزن'), v: T('400 g', '400 جم') }] },
      { id: 'p-bukhoor', cat: 'home', icon: '🪔', price: 65, stock: 25, sku: 'HM-007', brand: T('Oud Al Sharq', 'عود الشرق'),
        name: T('Oud Bukhoor Gift Box', 'علبة بخور عود هدية'), desc: T('Luxury oud bukhoor with a small burner.', 'بخور عود فاخر مع مبخرة صغيرة.'), details: [{ k: T('Contents', 'المحتويات'), v: T('Bukhoor + burner', 'بخور + مبخرة') }] },
      { id: 'p-candle', cat: 'home', icon: '🕯️', price: 29, stock: 70, sku: 'HM-008', brand: T('Glow', 'جلو'),
        name: T('Scented Candle', 'شمعة معطرة'), desc: T('Vanilla and amber scented soy candle, 40 hours.', 'شمعة صويا بعطر الفانيلا والعنبر، تدوم 40 ساعة.'), details: [{ k: T('Burn time', 'مدة الاشتعال'), v: T('40 hours', '40 ساعة') }] },
      { id: 'p-phones', cat: 'tech', icon: '🎧', price: 199, stock: 18, sku: 'EL-009', brand: T('SoundMax', 'ساوند ماكس'),
        name: T('Wireless Headphones', 'سماعات لاسلكية'), desc: T('Bluetooth 5.3 over-ear headphones with noise reduction.', 'سماعات بلوتوث 5.3 فوق الأذن مع خاصية تقليل الضوضاء.'),
        details: [{ k: T('Battery', 'البطارية'), v: T('30 hours', '30 ساعة') }, { k: T('Warranty', 'الضمان'), v: T('1 year', 'سنة') }] },
      { id: 'p-charger', cat: 'tech', icon: '🔌', price: 59, stock: 80, sku: 'EL-010', brand: T('VoltPlus', 'فولت بلس'),
        name: T('Fast Charger 30W', 'شاحن سريع 30 واط'), desc: T('USB-C fast charger for phones and tablets.', 'شاحن سريع USB-C للهواتف والأجهزة اللوحية.'), details: [{ k: T('Power', 'القدرة'), v: T('30 W', '30 واط') }] },
      { id: 'p-tshirt', cat: 'fashion', icon: '👕', price: 55, stock: 90, sku: 'FS-011', brand: T('Urban', 'أربن'),
        name: T('Cotton T-Shirt', 'تيشيرت قطني'), desc: T('Soft 100% cotton t-shirt, regular fit.', 'تيشيرت قطن 100% ناعم بقصة عادية.'), details: [{ k: T('Material', 'الخامة'), v: T('100% cotton', 'قطن 100%') }] },
      { id: 'p-socks', cat: 'fashion', icon: '🧦', price: 25, stock: 100, sku: 'FS-012', brand: T('Urban', 'أربن'),
        name: T('Sports Socks (3 pairs)', 'جوارب رياضية (3 أزواج)'), desc: T('Breathable cotton blend sports socks.', 'جوارب رياضية قطنية مريحة.'), details: [{ k: T('Pack', 'العبوة'), v: T('3 pairs', '3 أزواج') }] }
    ].map(p => ({ active: true, image: '', createdAt: Date.now(), ...p })),
    promotions: [
      { id: 'o-choc', type: 'bogo', buy: 1, get: 1, productIds: ['p-choc'], active: true },
      { id: 'o-drinks', type: 'percent', value: 15, categoryIds: ['drinks'], active: true },
      { id: 'o-socks', type: 'bundle', bundleQty: 3, bundlePrice: 60, productIds: ['p-tshirt'], active: true },
      { id: 'o-phones', type: 'amount', value: 30, productIds: ['p-phones'], active: true }
    ],
    coupons: [
      { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 50, maxDiscount: 40, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'SAVE25', type: 'amount', value: 25, minOrder: 200, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'FREESHIP', type: 'free_shipping', value: 0, minOrder: 0, limit: 0, used: 0, active: true, start: '', end: '' },
      { code: 'OLD5', type: 'percent', value: 5, minOrder: 0, limit: 0, used: 0, active: true, start: '', end: day(-30) }
    ],
    orders: []
  };
};
