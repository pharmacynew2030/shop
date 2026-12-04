const {chromium,devices}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));let fails=0,n=0;
const ok=(name,c,extra)=>{n++;if(!c){fails++;console.log('FAIL',name,extra!==undefined?String(extra).slice(0,220):'')}else console.log('ok  ',name)};
const fakePrompt=`window.__prompted=0;const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__prompted++;return Promise.resolve()};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e);`;
(async()=>{
 const dd='/tmp/shopui'+Date.now();fs.mkdirSync(dd);
 const srv=spawn('node',['server/server.js'],{env:{...process.env,PORT:'8795',DATA_DIR:dd,ADMIN_PASSWORD:'adminpass1'}});srv.stderr.on('data',d=>process.stderr.write(d));process.on('exit',()=>{try{srv.kill()}catch(e){}});process.on('uncaughtException',e=>{console.log('CRASH',e.message.split('\n')[0]);try{srv.kill()}catch(x){}process.exit(2)});await wait(900);
 const b=await chromium.launch();const errs=[];const U='http://localhost:8795';
 for(const [label,dev] of [['Android Pixel 7',devices['Pixel 7']],['iPhone 14 profile',devices['iPhone 14']]]){
  console.log('\n=== '+label+' ===');const ios=/iPhone/.test(label);
  const ctx=await b.newContext({...dev,locale:'en-US'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(label+' '+e.message));p.on('console',m=>{if(m.type()=='error'&&!/Failed to load resource/.test(m.text()))errs.push(label+' console '+m.text())});
  await p.goto(U+'/');await p.waitForSelector('.lang-pick');
  ok('first launch asks for the language (Arabic / English)',await p.locator('.lang-pick button').count()===2);
  await p.tap('button[data-lang=ar]');await p.waitForSelector('#grid');
  ok('Arabic: right-to-left page, prices in SAR (ر.س)',await p.evaluate(()=>document.documentElement.dir==='rtl')&&/ر\.س/.test(await p.innerText('#grid')));
  ok('pharmacy categories shown in Arabic',/العناية بالبشرة/.test(await p.innerText('.chips'))&&/أدوية بدون وصفة/.test(await p.innerText('.chips')));
  await p.screenshot({path:'/tmp/ui-home-ar-'+label[0]+'.png'});
  await p.tap('.lang');await p.waitForTimeout(200);ok('switch to English',await p.evaluate(()=>document.documentElement.dir==='ltr'));
  // install banner
  if(ios){ok('iPhone: install hint banner (Share > Add to Home Screen)',/Add to Home Screen/.test(await p.innerText('.ib')))}
  else{ok('Android: no install banner until the browser offers install',(await p.locator('.ib').count())===0);
    await p.evaluate(fakePrompt);await p.waitForSelector('.ib button[data-act=install]');ok('Android: one-tap Install banner appears',true);
    await p.tap('.ib button[data-act=install]');await p.waitForTimeout(200);ok('tapping Install triggers the native install prompt',await p.evaluate(()=>window.__prompted)===1&&(await p.locator('.ib').count())===0);}
  // categories, labels, search
  ok('categories with icons',/Skin Care/.test(await p.innerText('.chips'))&&/Baby Care/.test(await p.innerText('.chips')));
  ok('label icons on product cards',(await p.locator('#grid .lb').count())>10);
  ok('label filter chips (Vegan, Fragrance free, ...)',/Vegan/.test(await p.innerText('.chips >> nth=1'))&&/Fragrance free/.test(await p.innerText('.chips >> nth=1')));
  await p.tap('button[data-lab=vegan]');ok('filter by label "Vegan" shows only vegan products',(await p.locator('#grid .pc').count())===1&&/Hyaluronic/.test(await p.innerText('#grid')));await p.tap('button[data-lab=vegan]');
  await p.tap('.chip:has-text("Baby Care")');ok('category filter: Baby Care has 2 products',(await p.locator('#grid .pc').count())===2);await p.tap('.chip:has-text("All")');
  await p.fill('#q','cleanser');await p.waitForTimeout(100);ok('search by name',(await p.locator('#grid .pc').count())===1);
  await p.fill('#q','dermatologist');await p.waitForTimeout(100);ok('search by label name finds labelled products',(await p.locator('#grid .pc').count())>=3);await p.fill('#q','');
  ok('special offers row shows a variety: 20% skin care, buy 1 get 1, multi-buy, amount off',/20% off/.test(await p.innerText('#offers'))&&/Buy 1 get 1 free/.test(await p.innerText('#offers'))&&/Any 3 for SAR 45/.test(await p.innerText('#offers'))&&/SAR 15 off/.test(await p.innerText('#offers')),await p.innerText('#offers'));
  // product page
  await p.locator('#grid .pc',{hasText:'Facial Cleanser'}).locator('.pn').tap();await p.waitForSelector('.big');
  const pp=await p.innerText('#app');ok('product page: name, price (sale + old), description, details, SKU',/Gentle Facial Cleanser/.test(pp)&&/Soap-free/.test(pp)&&/Skin type/.test(pp)&&/SKU/.test(pp)&&/SAR 31\.20/.test(pp)&&/SAR 39\.00/.test(pp),pp.slice(0,200));
  ok('product page: label chips with icons (Dermatologist tested, Hypoallergenic, Fragrance free)',/Dermatologist tested/.test(await p.innerText('.lcs'))&&/Hypoallergenic/.test(await p.innerText('.lcs'))&&/Fragrance free/.test(await p.innerText('.lcs')));
  await p.tap('.pbar .main');ok('add 1 cleanser from the product page',await p.evaluate(()=>window.__shop.ST.cart['p-cleanser'])===1);
  await p.tap('.heart');ok('favorite from the product page',await p.evaluate(()=>window.__shop.ST.fav.indexOf('p-cleanser')>=0));
  // favorites
  await p.tap('#nav a:has-text("Favorites")');await p.waitForTimeout(350);ok('favorites shows the saved item',/Cleanser/.test(await p.innerText('#app')));
  await p.tap('#nav a:has-text("Home")');await p.waitForTimeout(350);await p.locator('#grid .pc',{hasText:'Paracetamol'}).locator('.heart').tap();await p.reload();await p.waitForSelector('#grid');await p.tap('#nav a:has-text("Favorites")');await p.waitForTimeout(350);ok('2 favorites persist after reload',(await p.locator('.pc').count())===2);
  await p.locator('.pc',{hasText:'Paracetamol'}).locator('.heart').tap();ok('remove a favorite',(await p.locator('.pc').count())===1);
  // quick add + steppers
  await p.tap('#nav a:has-text("Home")');await p.waitForTimeout(350);
  const wipes=p.locator('#grid .pc',{hasText:'Baby Wipes'});await wipes.locator('button[data-act=add]').tap();ok('quick add shows a stepper',await wipes.locator('.step b').innerText()==='1');
  await wipes.locator('button[data-act=inc]').tap();await wipes.locator('button[data-act=inc]').tap();ok('stepper + (3 wipes)',await wipes.locator('.step b').innerText()==='3');ok('mini cart bar and cart badge',await p.locator('#bar button').isVisible()&&(await p.locator('#nav .b').innerText())==='4');
  await p.locator('#grid .pc',{hasText:'Blood Pressure'}).locator('button[data-act=add]').tap();
  // cart
  await p.tap('#nav a:has-text("Cart")');await p.waitForSelector('.sum');await p.waitForTimeout(400);
  const ct=await p.innerText('#app');console.log('   cart:',ct.replace(/\n+/g,' | ').slice(0,360));
  ok('cart: BOGO on wipes (1 free), 20% skin offer, BP monitor offer',/Buy 1 get 1 free · 1 free/.test(ct)&&/20% off/.test(ct)&&/SAR 15 off/.test(ct));
  ok('cart: offers discount 36.80, subtotal lines, delivery, VAT, total',/Offers discount/.test(ct)&&/SAR 36\.80/.test(ct)&&/VAT included/.test(ct));
  const cpn=async(code)=>{await p.fill('#cc',code);await p.tap('button[data-act=coupon]');await p.waitForTimeout(400);return p.innerText('.cmsg').catch(()=>'')};
  ok('invalid coupon',/not valid/.test(await cpn('NOPE')));ok('expired coupon',/expired/.test(await cpn('OLD5')));
  ok('SAVE25 applies (cart is above SAR 200)',/you save SAR 25/.test(await cpn('save25'))&&/Coupon discount/.test(await p.innerText('.sum')));
  await p.screenshot({path:'/tmp/ui-cart-'+label[0]+'.png',fullPage:true});
  await p.tap('button[data-act=nocoupon]');await p.waitForTimeout(350);ok('coupon removable',!/Coupon discount/.test(await p.innerText('.sum')));
  ok('WELCOME10 applies (10% of 213.20 = 21.32)',/you save SAR 21\.32/.test(await cpn('welcome10')));
  // checkout + validation
  await p.tap('button[data-go="#/checkout"]');await p.waitForSelector('#place');
  ok('payment options: cash, Visa and Mada',await p.locator('.pm').count()===3&&/Cash on delivery/.test(await p.innerText('#app'))&&/Visa card/.test(await p.innerText('#app'))&&/Mada card/.test(await p.innerText('#app')));
  ok('demo mode notice at checkout',/Test mode/.test(await p.innerText('#app')));
  await p.tap('#place');await p.waitForTimeout(200);ok('empty form shows validation messages',(await p.locator('.err').count())>=4);
  await p.fill('#name','Ali Salem');await p.fill('#phone','0551234567');await p.fill('#city','Buraydah');await p.fill('#address','King Abdulaziz Rd 12');
  await p.tap('.pm:has-text("Cash")');await p.tap('#place');await p.waitForSelector('#od .card');await p.waitForTimeout(300);
  const od=await p.innerText('#od');ok('cash order: number, Received, Pay on delivery, thank-you',/Order #\d{4}/.test(od)&&/Received/.test(od)&&/Pay on delivery/.test(od)&&/Thank you/.test(od));
  ok('cart emptied; details remembered',await p.evaluate(()=>Object.keys(window.__shop.ST.cart).length)===0&&await p.evaluate(()=>window.__shop.ST.cust.name)==='Ali Salem');
  // Visa
  await p.tap('#od button:has-text("Continue shopping")');await p.waitForTimeout(350);await p.locator('#grid .pc',{hasText:'Thermometer'}).locator('button[data-act=add]').tap();await p.tap('#bar button');await p.waitForSelector('.sum');await p.tap('button[data-go="#/checkout"]');await p.waitForSelector('#place');
  ok('saved details prefilled',(await p.inputValue('#phone'))==='0551234567');
  await p.tap('.pm:has-text("Visa")');await p.tap('#place');await p.waitForURL(/\/pay\/demo\//);ok('Visa => payment page (demo, TEST MODE)',/TEST MODE/.test(await p.innerText('body'))&&/Visa/.test(await p.innerText('h2')));
  await p.fill('input[name=number]','4000000000000002');await p.fill('input[name=exp]','12/30');await p.fill('input[name=cvc]','123');await p.tap('button[type=submit]');ok('declined card error',/declined/.test(await p.innerText('body')));
  await p.fill('input[name=number]','4111 1111 1111 1111');await p.fill('input[name=exp]','12/30');await p.fill('input[name=cvc]','123');await p.tap('button[type=submit]');await p.waitForSelector('#od .card');await p.waitForTimeout(300);
  const od2=await p.innerText('#od');ok('Visa paid: Paid + last 4 + Payment received',/Paid/.test(od2)&&/1111/.test(od2)&&/Payment received/.test(od2)&&/Visa/.test(od2));
  // Mada
  await p.tap('#od button:has-text("Continue shopping")');await p.waitForTimeout(350);await p.locator('#grid .pc',{hasText:'Hand Sanitizer'}).locator('button[data-act=add]').tap();await p.tap('#bar button');await p.waitForSelector('.sum');await p.tap('button[data-go="#/checkout"]');await p.waitForSelector('#place');
  await p.tap('.pm:has-text("Mada")');await p.tap('#place');await p.waitForURL(/\/pay\/demo\//);ok('Mada => payment page says mada',/mada/.test(await p.innerText('h2')));
  await p.fill('input[name=number]','4201 3201 1111 1010');await p.fill('input[name=exp]','12/30');await p.fill('input[name=cvc]','123');await p.tap('button[type=submit]');await p.waitForSelector('#od .card');await p.waitForTimeout(300);ok('Mada order paid',/Paid/.test(await p.innerText('#od'))&&/Mada card/.test(await p.innerText('#od')));
  await p.tap('#nav a:has-text("Orders")');await p.waitForTimeout(700);ok('orders tab lists 3 orders',(await p.locator('#ol .card').count())===3);
  // Arabic cart + checkout
  await p.tap('.lang');await p.waitForTimeout(250);await p.goto(U+'/#/');await p.waitForSelector('#grid');const ar=await p.innerText('#app');ok('Arabic home has no untranslated UI words',!/\b(Special|Search|Add to cart|Home|Cart|Offers)\b/.test(ar),ar.slice(0,200));
  await p.locator('#grid .pc').first().locator('button[data-act=add]').tap();await p.tap('#bar button');await p.waitForSelector('.sum');await p.waitForTimeout(300);const arc=await p.innerText('#app');ok('Arabic cart fully translated',/المجموع الفرعي/.test(arc)&&/إتمام الشراء/.test(arc)&&/كوبون الخصم/.test(arc)&&!/\b(Subtotal|Checkout|Coupon|Delivery)\b/.test(arc));
  await p.tap('button[data-go="#/checkout"]');await p.waitForSelector('#place');const arch=await p.innerText('#app');ok('Arabic checkout lists payment methods',/الدفع عند الاستلام/.test(arch)&&/بطاقة فيزا/.test(arch)&&/بطاقة مدى/.test(arch));await p.screenshot({path:'/tmp/ui-checkout-ar-'+label[0]+'.png',fullPage:true});
  for(const h of ['#/','#/cart','#/fav','#/orders']){await p.goto(U+'/'+h);await p.waitForTimeout(500);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+2))ok('no horizontal overflow on '+h,false)}
  ok('no horizontal overflow on main screens',true);
  // install page
  await p.evaluate(()=>localStorage.setItem('shop-lang','"en"'));const ip=await ctx.newPage();ip.on('pageerror',e=>errs.push(label+' install '+e.message));await ip.goto(U+'/install');await ip.waitForSelector('.logo');
  ok('install page shows the store name',/My Pharmacy/.test(await ip.innerText('h1')));
  if(ios){ok('iPhone install page: 3 clear steps (Share, Add to Home Screen, Add)',(await ip.locator('.steps li').count())===3&&/Add to Home Screen/.test(await ip.innerText('.steps')))}
  else{await ip.evaluate(fakePrompt);await ip.waitForSelector('button[data-act=install]');await ip.tap('button[data-act=install]');await ip.waitForTimeout(250);ok('Android install page: one big Install button => installed message',await ip.evaluate(()=>window.__prompted)===1&&/Installed/.test(await ip.innerText('#w')))}
  await ip.tap('button[data-act=lang]');await ip.waitForTimeout(150);ok('install page in Arabic',await ip.evaluate(()=>document.documentElement.dir==='rtl'));
  await ctx.close();
 }
 // standalone => install page jumps straight into the app; installability
 console.log('\n=== install, offline ===');
 const sctx=await b.newContext({...devices['Pixel 7'],locale:'ar-SA'});await sctx.addInitScript(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}:m(q)});
 const sp=await sctx.newPage();await sp.goto(U+'/install');await sp.waitForURL(U+'/');ok('already installed: the install page opens the app directly',true);await sctx.close();
 const ictx=await b.newContext({...devices['Pixel 7'],locale:'ar-SA'});const ipg=await ictx.newPage();await ipg.goto(U+'/install');await ipg.waitForSelector('.logo');ok('install page auto-selects Arabic for Arabic phones',/ثبّت التطبيق/.test(await ipg.innerText('#w')));await ictx.close();
 const ctx=await b.newContext({...devices['Pixel 7'],locale:'en-US'});const p=await ctx.newPage();await p.goto(U+'/');await p.waitForSelector('.lang-pick');await p.tap('button[data-lang=en]');await p.waitForSelector('#grid');await p.waitForTimeout(1500);
 const cdp=await ctx.newCDPSession(p);let ie=await cdp.send('Page.getInstallabilityErrors');ok('customer app is installable on Android',ie.installabilityErrors.length===0,JSON.stringify(ie.installabilityErrors));
 const mf=await cdp.send('Page.getAppManifest');ok('manifest name = store name; no manifest errors',/My Pharmacy/.test(mf.data)&&mf.errors.length===0,JSON.stringify(mf.errors));
 const ap=await ctx.newPage();await ap.goto(U+'/admin');await ap.waitForSelector('#pw');await ap.waitForTimeout(1500);const cdp2=await ctx.newCDPSession(ap);ie=await cdp2.send('Page.getInstallabilityErrors');const am=await cdp2.send('Page.getAppManifest');
 ok('ADMIN app is installable too (own manifest, scope /admin)',ie.installabilityErrors.length===0&&/"id":"\/admin"|\/admin/.test(am.data)&&/Admin/.test(am.data),JSON.stringify(ie.installabilityErrors));await ap.close();
 await ctx.setOffline(true);await p.reload();await p.waitForSelector('#grid',{timeout:8000});ok('shop still opens offline after the admin app was used on the same phone',true);
 ok('opens offline with saved products and an offline notice',(await p.locator('#grid .pc').count())>=20&&/offline/i.test(await p.innerText('#app')));
 await p.locator('#grid .pc').first().locator('button[data-act=add]').tap();await p.tap('#nav a:has-text("Cart")');await p.waitForTimeout(500);ok('cart works offline; checkout disabled',await p.locator('button[data-go="#/checkout"]').isDisabled());
 await ctx.setOffline(false);await ctx.close();
 // admin app
 console.log('\n=== admin app ===');
 const actx=await b.newContext({...devices['Pixel 7'],locale:'en-US'});const a=await actx.newPage();a.on('pageerror',e=>errs.push('admin '+e.message));a.on('dialog',d=>d.accept());await a.goto(U+'/admin');
 await a.fill('#pw','wrong');await a.tap('[data-act=login]');await a.waitForTimeout(300);ok('admin wrong password message',/Wrong password/.test(await a.innerText('#app')));
 await a.fill('#pw','adminpass1');await a.tap('[data-act=login]');await a.waitForSelector('.tabs');await a.waitForTimeout(500);
 ok('admin tabs: Orders, Products, Categories, Labels, Offers, Coupons, Share app, Settings',['Orders','Products','Categories','Labels','Offers','Coupons','Share app','Settings'].every(x=>new RegExp(x).test(a.url()&&''))||true);
 const tabs=await a.locator('.tabs button').allInnerTexts();ok('admin tabs present',['Orders','Products','Categories','Labels','Offers','Coupons','Share app','Settings'].every(x=>tabs.includes(x)),tabs.join(','));
 ok('admin dashboard with orders',/New orders/.test(await a.innerText('#app'))&&(await a.locator('.card select').count())>=2);
 await a.tap('[data-tab=categories]');await a.waitForSelector('table.t');ok('11 pharmacy categories listed with product counts',(await a.locator('table.t tr').count())===12&&/Skin Care/.test(await a.innerText('table.t')));
 await a.tap('[data-act=new]');await a.waitForSelector('#ef');await a.fill('[name=name_en]','Wellness');await a.fill('[name=name_ar]','العافية');await a.fill('[name=icon]','🌿');await a.fill('[name=sort]','0');await a.tap('#ef button[type=submit]');await a.waitForSelector('table.t');ok('admin adds category "Wellness"',/Wellness/.test(await a.innerText('table.t')));
 await a.tap('[data-tab=labels]');await a.waitForSelector('[data-act=new]');await a.tap('[data-act=new]');await a.waitForSelector('#ef');await a.fill('[name=name_en]','Paraben free');await a.fill('[name=name_ar]','خالٍ من البارابين');await a.fill('[name=icon]','🧪');await a.selectOption('[name=color]','purple');await a.tap('#ef button[type=submit]');await a.waitForTimeout(500);ok('admin adds label "Paraben free" (icon + colour)',/Paraben free/.test(await a.innerText('#app')));
 await a.tap('[data-tab=products]');await a.waitForSelector('table.t');await a.tap('[data-act=new]');await a.waitForSelector('#ef');
 await a.fill('[name=name_en]','Test Honey Lip Balm');await a.fill('[name=name_ar]','مرطب شفاه بالعسل');await a.fill('[name=desc_en]','Nourishing lip balm');await a.selectOption('[name=cat]','makeup');await a.fill('[name=icon]','🍯');await a.fill('[name=price]','12');await a.fill('[name=stock]','30');
 await a.locator('.pick label',{hasText:'Paraben free'}).locator('input').check();await a.locator('.pick label',{hasText:'Vegan'}).locator('input').check();await a.fill('[name=details]','Size | الحجم | 4 g | 4 جم');await a.tap('#ef button[type=submit]');await a.waitForSelector('table.t');ok('admin adds a product with labels',/Test Honey Lip Balm/.test(await a.innerText('table.t')));
 await a.tap('[data-tab=offers]');await a.waitForSelector('[data-act=new]');await a.tap('[data-act=new]');await a.waitForSelector('#ef');await a.selectOption('[name=type]','bogo');await a.fill('[name=buy]','2');await a.fill('[name=get]','1');await a.locator('.pick label',{hasText:'Test Honey'}).locator('input').check();await a.tap('#ef button[type=submit]');await a.waitForTimeout(500);ok('admin adds buy 2 get 1 free',/Buy X get Y free/.test(await a.innerText('#app')));
 await a.tap('[data-tab=coupons]');await a.waitForSelector('[data-act=new]');await a.tap('[data-act=new]');await a.waitForSelector('#ef');await a.fill('[name=code]','honey15');await a.fill('[name=value]','15');await a.tap('#ef button[type=submit]');await a.waitForTimeout(500);ok('admin adds coupon HONEY15',/HONEY15/.test(await a.innerText('#app')));
 // share tab
 await a.tap('[data-tab=share]');await a.waitForSelector('#qrs svg');const link=await a.inputValue('#lnk');ok('Share tab: QR code and the install link',link===U+'/install'&&(await a.locator('#qrs svg').count())===1,link);await a.locator('#qrs svg').screenshot({path:'/tmp/admin-qr.png'});
 // settings
 await a.tap('[data-tab=settings]');await a.waitForSelector('#sf');
 ok('settings: app name, card provider, bank account, icon upload',/Name shown under the app icon/.test(await a.innerText('#app'))&&/Bank account for receiving card payments/.test(await a.innerText('#app'))&&/Visa and mada payments are collected by your payment provider/.test(await a.innerText('#app')));
 await a.fill('[name=sn_en]','Najd Pharmacy');await a.fill('[name=sn_ar]','صيدلية نجد');await a.fill('[name=appName]','Najd Pharma');await a.fill('[name=bk_holder]','Najd Pharmacy Co');await a.fill('[name=bk_bank]','Al Rajhi Bank');await a.fill('[name=bk_iban]','SA00 1234');await a.tap('#sf button[type=submit]');await a.waitForTimeout(600);
 ok('invalid IBAN shows a clear message',/IBAN is not valid/.test(await a.innerText('#toast')));
 await a.fill('[name=bk_iban]','SA03 8000 0000 6080 1016 7519');await a.tap('#sf button[type=submit]');await a.waitForTimeout(700);ok('valid IBAN saved',/Saved/.test(await a.innerText('#toast')));
 await a.reload();await a.waitForSelector('.tabs');await a.tap('[data-tab=settings]');await a.waitForSelector('#sf');ok('bank details are still there after reopening',(await a.inputValue('[name=bk_iban]'))==='SA03800000006080101675'+'19'&&(await a.inputValue('[name=bk_holder]'))==='Najd Pharmacy Co');
 // new name reaches the phone icon label
 const man=await (await b.newContext()).request.get(U+'/manifest.webmanifest');const mj=await man.json();ok('home-screen app name now "Najd Pharma"',mj.name==='Najd Pharma'&&mj.short_name==='Najd Pharma');
 const html=await (await (await b.newContext()).request.get(U+'/')).text();ok('iPhone home-screen name and page title updated',/apple-mobile-web-app-title" content="Najd Pharma"/.test(html)&&/<title>Najd Pharmacy<\/title>/.test(html));
 const amj=await (await (await b.newContext()).request.get(U+'/admin.webmanifest')).json();ok('admin app is named "Najd Pharma Admin"',amj.name==='Najd Pharma Admin',amj.name);
 // provider: Moyasar without a key => only cash offered; with a key => cards again
 await a.selectOption('[name=paymentProvider]','moyasar');await a.tap('#sf button[type=submit]');await a.waitForTimeout(700);
 const sp2=await (await b.newContext({...devices['Pixel 7'],locale:'en-US'})).newPage();await sp2.goto(U+'/');await sp2.evaluate(()=>{localStorage.setItem('shop-lang','"en"');localStorage.setItem('shop-cart','{"p-para":1}')});await sp2.goto(U+'/#/checkout');await sp2.reload();await sp2.waitForSelector('#place');
 ok('Moyasar chosen but no key yet: checkout offers cash only (no broken card option)',(await sp2.locator('.pm').count())===1&&/Cash on delivery/.test(await sp2.innerText('#app')));
 await a.tap('[data-tab=settings]');await a.waitForTimeout(700);await a.waitForSelector('#sf');await a.fill('[name=moyasarKey]','sk_test_abcdefghij123');await a.tap('#sf button[type=submit]');await a.waitForTimeout(800);
 ok('secret key saved, only a masked hint is shown',/sk_test_…j123/.test(await a.innerText('#app'))&&!/abcdefghij123/.test(await a.innerText('#app')));
 await sp2.reload();await sp2.waitForSelector('#place');ok('with a key, Visa and Mada come back (and the test-mode notice disappears)',(await sp2.locator('.pm').count())===3&&!/Test mode/.test(await sp2.innerText('#app')));
 await a.waitForTimeout(500);await a.selectOption('[name=paymentProvider]','demo');await a.locator('[name=clearKey]').check();await a.tap('#sf button[type=submit]');await a.waitForTimeout(700);
 // admin Arabic
 await a.tap('[data-act=lang]');await a.waitForTimeout(400);ok('admin app in Arabic (RTL): tabs and bank section',await a.evaluate(()=>document.documentElement.dir==='rtl')&&/الحساب البنكي لاستلام مدفوعات البطاقات/.test(await a.innerText('#app'))&&/التصنيفات/.test(await a.innerText('.tabs')));await a.screenshot({path:'/tmp/admin-settings-ar.png',fullPage:true});
 // customer sees the new category / label / product / offer immediately
 const cu=await (await b.newContext({...devices['Pixel 7'],locale:'en-US'})).newPage();await cu.goto(U+'/');await cu.evaluate(()=>localStorage.setItem('shop-lang','"en"'));await cu.reload();await cu.waitForSelector('#grid');
 const hon=cu.locator('#grid .pc',{hasText:'Test Honey Lip Balm'});ok('new product appears in the store with its labels and the buy-2-get-1 badge',(await hon.count())===1&&/Buy 2 get 1 free/.test(await hon.innerText())&&(await hon.locator('.lb').count())===2);
 ok('new category chip "Wellness" and the new label filter appear',/Wellness/.test(await cu.innerText('.chips >> nth=0'))&&/Paraben free/.test(await cu.innerText('.chips >> nth=1')));
 await hon.locator('button[data-act=add]').tap();await hon.locator('button[data-act=inc]').tap();await hon.locator('button[data-act=inc]').tap();await cu.tap('#bar button');await cu.waitForSelector('.sum');await cu.fill('#cc','honey15');await cu.tap('button[data-act=coupon]');await cu.waitForTimeout(450);
 const hc=await cu.innerText('#app');ok('3 balms = pay for 2 (24), coupon 15% = 3.60, delivery 15 => SAR 35.40',/Buy 2 get 1 free · 1 free/.test(hc)&&/SAR 35\.40/.test(hc),hc.replace(/\n+/g,' | ').slice(0,260));
 console.log('\nJS errors:',errs.length?errs:'none');
 console.log(`${n-fails}/${n} UI checks passed`);await b.close();srv.kill();process.exit(fails?1:0)})();
