'use strict';
/* Sample catalog for a pharmacy / personal-care store. Replace it from the admin app.
   The labels on the sample products are only examples: attach a claim (halal, dermatologist tested, ...) only when it is true for your product. */
const T = (en, ar) => ({ en, ar });
const D = (ke, ka, ve, va) => ({ k: T(ke, ka), v: T(ve, va) });
const SEED_VERSION = 3;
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
      P('p-para', 'meds', '💊', 6.5, 120, 'Paracetamol 500 mg Tablets (20)', 'باراسيتامول 500 مجم أقراص (20)', 'Over-the-counter pain and fever reliever. Read the leaflet and follow your pharmacist\'s advice.', 'مسكّن للألم وخافض للحرارة بدون وصفة طبية. اقرأ النشرة الداخلية واتبع نصيحة الصيدلي.', 'PharmaCare', 'فارماكير', ['otc', 'advice'], [D('Form', 'الشكل', 'Tablets', 'أقراص'), D('Pack', 'العبوة', '20 tablets', '20 قرصًا')]),
      P('p-ibu', 'meds', '💊', 11, 90, 'Ibuprofen 400 mg Tablets (20)', 'إيبوبروفين 400 مجم أقراص (20)', 'Relief of pain and inflammation. Take with food. Ask your pharmacist if unsure.', 'لتخفيف الألم والالتهاب. يؤخذ مع الطعام. اسأل الصيدلي عند الحاجة.', 'PharmaCare', 'فارماكير', ['otc', 'advice'], [D('Form', 'الشكل', 'Tablets', 'أقراص'), D('Pack', 'العبوة', '20 tablets', '20 قرصًا')]),
      P('p-ors', 'meds', '🧂', 14, 70, 'Oral Rehydration Salts (6 sachets)', 'أملاح معالجة الجفاف (6 أكياس)', 'Replaces fluids and salts lost through diarrhea or heat. Dissolve in clean water.', 'تعوّض السوائل والأملاح المفقودة بسبب الإسهال أو الحر. تُذاب في ماء نظيف.', 'PharmaCare', 'فارماكير', ['advice'], [D('Pack', 'العبوة', '6 sachets', '6 أكياس')]),
      P('p-antacid', 'meds', '🍬', 12, 80, 'Antacid Chewable Tablets (24)', 'أقراص مضادة للحموضة قابلة للمضغ (24)', 'Fast relief from heartburn and indigestion. Mint flavor.', 'تخفيف سريع للحموضة وعسر الهضم. بنكهة النعناع.', 'PharmaCare', 'فارماكير', ['otc'], [D('Flavor', 'النكهة', 'Mint', 'نعناع'), D('Pack', 'العبوة', '24 tablets', '24 قرصًا')]),
      P('p-vitc', 'vitamins', '🍊', 28, 100, 'Vitamin C 1000 mg Effervescent (20)', 'فيتامين سي 1000 مجم فوّار (20)', 'Effervescent vitamin C tablets with an orange taste.', 'أقراص فيتامين سي فوّارة بطعم البرتقال.', 'VitaLife', 'فيتا لايف', ['advice'], [D('Strength', 'التركيز', '1000 mg', '1000 مجم'), D('Pack', 'العبوة', '20 tablets', '20 قرصًا')]),
      P('p-vitd', 'vitamins', '☀️', 45, 60, 'Vitamin D3 2000 IU Softgels (60)', 'فيتامين د3 2000 وحدة كبسولات (60)', 'Daily vitamin D3 supplement for bone and muscle health.', 'مكمل يومي من فيتامين د3 لصحة العظام والعضلات.', 'VitaLife', 'فيتا لايف', ['advice'], [D('Strength', 'التركيز', '2000 IU', '2000 وحدة'), D('Pack', 'العبوة', '60 softgels', '60 كبسولة')]),
      P('p-omega', 'vitamins', '🐟', 69, 40, 'Omega-3 Fish Oil 1000 mg (60)', 'أوميغا 3 زيت السمك 1000 مجم (60)', 'Purified fish oil rich in EPA and DHA.', 'زيت سمك منقّى غني بـ EPA و DHA.', 'VitaLife', 'فيتا لايف', ['advice'], [D('Pack', 'العبوة', '60 softgels', '60 كبسولة')]),
      P('p-multi', 'vitamins', '🌈', 52, 55, 'Multivitamin for Women (30 tablets)', 'فيتامينات متعددة للنساء (30 قرصًا)', 'A daily multivitamin with iron, folate and vitamin B12.', 'فيتامينات متعددة يومية مع الحديد والفولات وفيتامين ب12.', 'VitaLife', 'فيتا لايف', ['advice'], [D('Pack', 'العبوة', '30 tablets', '30 قرصًا')]),
      P('p-cleanser', 'skin', '🧴', 39, 75, 'Gentle Facial Cleanser 200 ml', 'غسول وجه لطيف 200 مل', 'Soap-free daily cleanser for normal to sensitive skin.', 'غسول يومي خالٍ من الصابون للبشرة العادية والحساسة.', 'DermaGlow', 'ديرما جلو', ['derm', 'hypo', 'fragfree'], [D('Volume', 'الحجم', '200 ml', '200 مل'), D('Skin type', 'نوع البشرة', 'Normal to sensitive', 'عادية إلى حساسة')]),
      P('p-cream', 'skin', '🫙', 55, 65, 'Daily Moisturizing Cream 50 ml', 'كريم مرطب يومي 50 مل', 'Lightweight 24-hour moisture with hyaluronic acid.', 'ترطيب خفيف يدوم 24 ساعة بحمض الهيالورونيك.', 'DermaGlow', 'ديرما جلو', ['derm', 'hypo'], [D('Volume', 'الحجم', '50 ml', '50 مل')]),
      P('p-spf', 'skin', '☀️', 62, 50, 'Sunscreen SPF 50+ (50 ml)', 'واقي شمس SPF 50+ (50 مل)', 'Broad-spectrum UVA/UVB protection, non-greasy finish.', 'حماية واسعة من الأشعة فوق البنفسجية بملمس غير دهني.', 'DermaGlow', 'ديرما جلو', ['spf', 'derm'], [D('Volume', 'الحجم', '50 ml', '50 مل'), D('SPF', 'معامل الحماية', '50+', '+50')]),
      P('p-serum', 'skin', '💧', 89, 30, 'Hyaluronic Acid Serum 30 ml', 'سيروم حمض الهيالورونيك 30 مل', 'Hydrating face serum for plump, smooth skin.', 'سيروم مرطب للوجه لبشرة ممتلئة وناعمة.', 'DermaGlow', 'ديرما جلو', ['vegan', 'cruelty'], [D('Volume', 'الحجم', '30 ml', '30 مل')]),
      P('p-shampoo', 'hair', '🧴', 34, 70, 'Anti-Dandruff Shampoo 400 ml', 'شامبو ضد القشرة 400 مل', 'Daily shampoo that helps control flaking and itching.', 'شامبو يومي يساعد على السيطرة على التقشر والحكة.', 'SilkRoot', 'سيلك روت', [], [D('Volume', 'الحجم', '400 ml', '400 مل')]),
      P('p-argan', 'hair', '🌰', 48, 45, 'Argan Oil Hair Serum 100 ml', 'سيروم زيت الأرغان للشعر 100 مل', 'Smooths frizz and adds shine without weighing hair down.', 'يمنح النعومة واللمعان ويقلل الهيشان دون أن يثقل الشعر.', 'SilkRoot', 'سيلك روت', ['natural'], [D('Volume', 'الحجم', '100 ml', '100 مل')]),
      P('p-lipstick', 'makeup', '💄', 45, 5, 'Matte Lipstick - Rose', 'أحمر شفاه مات - وردي', 'Long-wear matte color in a comfortable formula.', 'لون مات يدوم طويلًا بتركيبة مريحة.', 'Belle', 'بيل', ['cruelty'], [D('Shade', 'اللون', 'Rose', 'وردي')]),
      P('p-mascara', 'makeup', '👁️', 38, 40, 'Waterproof Mascara - Black', 'ماسكارا مقاومة للماء - أسود', 'Volume and length that lasts all day.', 'كثافة وطول يدومان طوال اليوم.', 'Belle', 'بيل', ['cruelty'], [D('Shade', 'اللون', 'Black', 'أسود')]),
      P('p-edp', 'fragrance', '🌸', 149, 25, 'Eau de Parfum for Her 50 ml', 'عطر نسائي أو دو بارفان 50 مل', 'A floral-woody fragrance with notes of jasmine and amber.', 'عطر زهري خشبي بنفحات الياسمين والعنبر.', 'Maison Nour', 'ميزون نور', [], [D('Volume', 'الحجم', '50 ml', '50 مل')]),
      P('p-mist', 'fragrance', '🪔', 55, 60, 'Oud Body Mist 100 ml', 'معطر جسم بالعود 100 مل', 'Light oud scent for everyday wear.', 'رائحة عود خفيفة للاستخدام اليومي.', 'Maison Nour', 'ميزون نور', ['alcfree'], [D('Volume', 'الحجم', '100 ml', '100 مل')]),
      P('p-diaper', 'baby', '👶', 62, 50, 'Baby Diapers Size 3 (44)', 'حفاضات أطفال مقاس 3 (44)', 'Soft, breathable diapers with a wetness indicator.', 'حفاضات ناعمة وقابلة للتهوية مع مؤشر الرطوبة.', 'LittleOne', 'ليتل وان', ['baby'], [D('Size', 'المقاس', '3 (6-10 kg)', '3 (6-10 كجم)'), D('Pack', 'العبوة', '44 diapers', '44 حفاضة')]),
      P('p-wipes', 'baby', '🧻', 14, 150, 'Gentle Baby Wipes (72)', 'مناديل أطفال لطيفة (72)', 'Alcohol-free wipes for sensitive skin.', 'مناديل خالية من الكحول للبشرة الحساسة.', 'LittleOne', 'ليتل وان', ['baby', 'hypo', 'fragfree', 'alcfree'], [D('Pack', 'العبوة', '72 wipes', '72 منديلًا')]),
      P('p-paste', 'oral', '🪥', 18, 140, 'Whitening Toothpaste 100 ml', 'معجون أسنان مبيّض 100 مل', 'Fluoride toothpaste that gently removes surface stains.', 'معجون بالفلورايد يزيل البقع السطحية بلطف.', 'BrightSmile', 'برايت سمايل', [], [D('Volume', 'الحجم', '100 ml', '100 مل')]),
      P('p-brush', 'oral', '🪥', 12, 110, 'Soft Toothbrush (pack of 2)', 'فرشاة أسنان ناعمة (عبوة من 2)', 'Soft bristles that are gentle on gums.', 'شعيرات ناعمة لطيفة على اللثة.', 'BrightSmile', 'برايت سمايل', [], [D('Pack', 'العبوة', '2 brushes', 'فرشاتان')]),
      P('p-bandage', 'firstaid', '🩹', 10, 130, 'Adhesive Bandages (40)', 'لصقات جروح (40)', 'Breathable adhesive bandages in assorted sizes.', 'لصقات جروح قابلة للتهوية بمقاسات متنوعة.', 'CareFirst', 'كير فيرست', [], [D('Pack', 'العبوة', '40 pieces', '40 قطعة')]),
      P('p-antisep', 'firstaid', '🧪', 13, 85, 'Antiseptic Solution 100 ml', 'محلول مطهر 100 مل', 'For cleaning minor cuts and scrapes. For external use only.', 'لتنظيف الجروح والخدوش البسيطة. للاستعمال الخارجي فقط.', 'CareFirst', 'كير فيرست', ['advice'], [D('Volume', 'الحجم', '100 ml', '100 مل')]),
      P('p-thermo', 'devices', '🌡️', 29, 45, 'Digital Thermometer', 'ميزان حرارة رقمي', 'Fast and accurate digital thermometer with a memory function.', 'ميزان حرارة رقمي سريع ودقيق مع خاصية الذاكرة.', 'MediTech', 'ميدي تك', [], [D('Warranty', 'الضمان', '1 year', 'سنة')]),
      P('p-bpm', 'devices', '🩺', 169, 15, 'Upper-Arm Blood Pressure Monitor', 'جهاز قياس ضغط الدم للذراع', 'Automatic blood pressure monitor with a large display and memory.', 'جهاز قياس ضغط الدم أوتوماتيكي بشاشة كبيرة وذاكرة.', 'MediTech', 'ميدي تك', [], [D('Warranty', 'الضمان', '2 years', 'سنتان'), D('Memory', 'الذاكرة', '2 x 90 readings', '2 × 90 قراءة')]),
      P('p-sanit', 'hygiene', '🧴', 22, 100, 'Hand Sanitizer 500 ml', 'معقم يدين 500 مل', 'Quick-drying hand sanitizer gel.', 'جل معقم لليدين سريع الجفاف.', 'CareFirst', 'كير فيرست', [], [D('Volume', 'الحجم', '500 ml', '500 مل')]),
      P('p-lotion', 'hygiene', '🧴', 29, 80, 'Body Lotion 400 ml', 'لوشن للجسم 400 مل', 'Rich daily body lotion with shea butter.', 'لوشن يومي غني للجسم بزبدة الشيا.', 'DermaGlow', 'ديرما جلو', ['hypo'], [D('Volume', 'الحجم', '400 ml', '400 مل')])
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
