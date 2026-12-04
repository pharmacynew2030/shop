# Pharmacy and personal-care store app (Android, iPhone, Arabic / English, SAR)

An online store that installs on Android and iPhone like an app. Prices in Saudi Riyal, cash on delivery, Visa and mada, offers, coupons, favorites. A second installable app, the **admin app**, lets you manage everything from your phone.

## Quick start (Windows)
1. Unzip the folder. 2. Double-click **START-STORE.bat** (first time it may install Node.js: if it says so, close the window and double-click again). Leave the black window open.
3. A page opens with **QR codes**: the first is the **customer install link**, the third opens the **admin app** (the password is on the same page; `RESET-ADMIN-PASSWORD.bat` makes a new one).
The temporary address (Cloudflare quick tunnel) works only while the PC and the black window are on and changes each time. For a permanent address see "Put it online".

## How customers install the app (one step)
Send customers the **install link** or its **QR code** (admin app > **Share app** > Copy / Share / Download QR image).
- **Android (Chrome):** the link opens an install page with one big **Install app** button. One tap installs it.
- **iPhone (Safari):** Apple does not allow websites to install themselves, so the page shows the two required taps (Share, Add to Home Screen). The app also shows this hint on its home screen.
- Customers who open the normal store link see a small "Install our app" banner (Android: one tap; iPhone: the hint).
Already-installed customers who open the install link go straight into the app.

## The admin app (install it on your phone)
Open `your-address/admin`, sign in, then install it like any app (Chrome menu > Install app / iPhone Share > Add to Home Screen). It is a separate app on your home screen named **"<your app name> Admin"** (or **"إدارة <name>"** for an Arabic name). Tabs: Orders, Products, Categories, Labels, Offers, Coupons, Share app, Settings. English or Arabic. It needs internet to save changes; it shows a message when you are offline.

### Categories and labels (icons for cosmetics and pharmacy)
- **Categories:** add, rename (Arabic and English), choose an emoji icon, and set the order number. Deleting a category keeps its products (they become uncategorised).
- **Labels:** small icons you attach to products, with a colour: for example *Vegan, Fragrance free, Dermatologist tested, Hypoallergenic, Halal certified, SFDA registered, Cruelty free, Sun protection, Safe for babies, Ask your pharmacist, OTC medicine*. Create your own. Tick the labels on each product (Products tab). Customers see the icons on the product cards, the full chips on the product page, and can **filter by label** on the home screen.
**Only attach a label when it is true for the product** (halal, dermatologist tested, SFDA registered, and similar are claims). The labels on the sample products are examples only.

### App name and icon
- Settings > **Name shown under the app icon** (up to 24 characters; leave empty to use the store name). Android reads it from the app manifest and iPhone from the page, both updated automatically.
- Settings > **App icon**: upload a square PNG (512 x 512 recommended) to use your logo.
Phones that already installed the app update the name and icon within about a day; reinstalling shows them immediately.

### Card payments and your bank account (Settings)
- **Card payments (Visa and mada):** choose **Demo** (test cards only, no real money) or **Moyasar** and paste your Moyasar **secret key** (kept on the server, shown only as `sk_live_…1234`). Until a key is saved, Visa and mada are hidden at checkout so customers never see a broken option. Payments are confirmed with Moyasar directly (amount, currency and order must match).
- **Bank account for receiving card payments:** account holder, bank, **IBAN** (validated: SA + 22 characters, mod-97 check), optional SWIFT, notes. **Important:** card money is collected by your payment provider and paid out to the bank account registered in *your provider account*; this app cannot send or route money. Register the same IBAN with the provider. The details you enter here are a copy for your reference, are only visible in the admin app and are never sent to customers.
- Cash on delivery, Visa and mada can each be switched on or off.

## The sample catalog (pharmacy and personal care)
28 products in 11 categories (OTC medicines, vitamins, skin care, hair care, makeup, fragrance, baby care, oral care, first aid, medical devices, personal hygiene), 14 labels, 5 offers (buy 1 get 1, percent off a category, amount off, multi-buy price) and coupons `WELCOME10`, `SAVE25`, `FREESHIP`. If your database still has the old demo catalog it is **replaced automatically** at the first start (your store name, settings, password and real orders are kept; test orders for the demo products are removed). Settings > **Reload the pharmacy sample catalog** restores the sample at any time (orders are kept). Replace the sample products with your own in the admin app.
Selling medicines online is regulated in Saudi Arabia (SFDA / Ministry of Health, pharmacy licensing). Check the rules before you list medicines, and check the VAT treatment of medicines with your accountant (the store prices include 15% VAT).

## Put it online
Phones need an `https://` address for installing and offline browsing. Options: a small cloud server with Node.js behind Caddy/nginx, or any host that runs Docker (a `Dockerfile` is included) with a **persistent disk** mounted at `/data`:
```
docker build -t store .
docker run -d -p 8080:8080 -v store-data:/data -e ADMIN_PASSWORD=choose-a-strong-one store
```
Environment variables: `PORT`, `DATA_DIR`, `ADMIN_PASSWORD`, `PAYMENT_PROVIDER`, `MOYASAR_SECRET_KEY`, `PUBLIC_URL`, `TRUST_PROXY=1` (behind a proxy). The payment provider and key can instead be set in the admin app. Everything (including the secret key and your bank details) is stored in `data/db.json`: **keep that file and the server private and back it up.**

## Other
- Customers: guest checkout, saved details, favorites/cart/orders kept on their own device, browsing works offline.
- Orders: status (received, confirmed, on the way, delivered, cancelled) and payment status in the admin app. Stock is reserved when an order is placed and returned if it is cancelled or a card payment is not completed within an hour.
- Tests: `npm test` runs 18 pricing and 86 server tests. `test-ui.js` (133 checks on emulated Android and iPhone screens) needs Playwright.

## Honest limits
- A web app cannot install itself silently: Android is one tap, iPhone needs the Share > Add to Home Screen steps (Apple's rule).
- This is an installable web app, not an APK or IPA. For Google Play / the App Store wrap it with Capacitor (`capacitor.config.json` included). Apple may reject apps that are only a website.
- Tested on emulated Android and iPhone screens in Chrome, not on real devices or in real Safari. Try it on your own phones.
- Moyasar was tested against a simulated Moyasar server, not the live service: test with your Moyasar test key first.
- No customer accounts, SMS/e-mail notifications, delivery tracking or product image upload (use image links or the emoji icon).
- Check the legal requirements for online stores in Saudi Arabia before taking real orders.

---

## ملخص بالعربية
- **تثبيت العميل بخطوة واحدة:** أرسل للعميل رابط التثبيت أو رمز QR من تطبيق الإدارة (تبويب «مشاركة التطبيق»). على أندرويد يضغط زر «تثبيت التطبيق» مرة واحدة. على آيفون تعرض الصفحة خطوتين (مشاركة ثم إضافة إلى الشاشة الرئيسية) لأن آبل لا تسمح بالتثبيت التلقائي.
- **تطبيق الإدارة:** افتح `العنوان/admin` ثم ثبّته على هاتفك. يظهر باسم «إدارة + اسم متجرك». من الإعدادات تغيّر الاسم الذي يظهر تحت الأيقونة وترفع شعارك.
- **التصنيفات والملصقات:** عدّل التصنيفات وأضف ملصقات بأيقونات (نباتي، خالٍ من العطور، مُختبَر جلديًا، حلال، مسجل لدى الهيئة...) وألصقها بالمنتجات. أضف الملصق فقط إذا كان صحيحًا.
- **الحساب البنكي:** أدخل الآيفان (يتم التحقق منه) في الإعدادات. تُحصَّل مدفوعات فيزا ومدى عبر مزوّد الدفع (مثل Moyasar) وتُحوَّل إلى الحساب المسجل لديه؛ هذا التطبيق لا يحوّل الأموال، فسجّل نفس الآيفان لدى المزوّد.
- **بيانات الصيدلية:** حُمّلت بيانات تجريبية (28 منتجًا و11 تصنيفًا) وتُستبدل البيانات التجريبية القديمة تلقائيًا. بيع الأدوية عبر الإنترنت منظَّم، تأكد من متطلبات هيئة الغذاء والدواء ووزارة الصحة.
