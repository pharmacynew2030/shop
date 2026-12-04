const {spawn}=require('child_process');const http=require('http');const fs=require('fs');const path=require('path');const zlib=require('zlib');
const wait=ms=>new Promise(r=>setTimeout(r,ms));let fails=0,n=0;
const ok=(name,c,extra)=>{n++;if(!c){fails++;console.log('FAIL',name,extra!==undefined?JSON.stringify(extra).slice(0,240):'')}else console.log('ok  ',name)};
const req=(port,method,p,body,headers={})=>new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const r=http.request({host:'localhost',port,path:p,method,headers:{...(d?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}:{}),...headers}},rs=>{const ch=[];rs.on('data',c=>ch.push(c));rs.on('end',()=>{const buf=Buffer.concat(ch),t=buf.toString();let j=null;try{j=JSON.parse(t)}catch(e){}res({s:rs.statusCode,j,t,buf,h:rs.headers})})});r.on('error',rej);if(d)r.write(d);r.end()});
const form=(port,p,obj)=>new Promise((res,rej)=>{const d=new URLSearchParams(obj).toString();const r=http.request({host:'localhost',port,path:p,method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Content-Length':Buffer.byteLength(d)}},rs=>{let b='';rs.on('data',c=>b+=c);rs.on('end',()=>res({s:rs.statusCode,t:b,h:rs.headers}))});r.on('error',rej);r.write(d);r.end()});
const procs=[];
const start=(port,env,dd)=>{dd=dd||('/tmp/shop'+port+Date.now());fs.mkdirSync(dd,{recursive:true});const p=spawn('node',[path.join(__dirname,'server.js')],{env:{...process.env,PORT:port,DATA_DIR:dd,ADMIN_PASSWORD:'adminpass1',...env}});p.stderr.on('data',d=>process.stderr.write(d));p.dd=dd;procs.push(p);return p};
function png(w,h){const crcT=[];for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;crcT[i]=c>>>0}const crc=b=>{let c=0xFFFFFFFF;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 const chunk=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;const raw=Buffer.alloc((w*3+1)*h,0x7f);for(let y=0;y<h;y++)raw[y*(w*3+1)]=0;
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
function mkIban(){const bban='80000000608010167519';let rem=0;for(const ch of bban+'SA00'){const d=/\d/.test(ch)?ch:String(ch.charCodeAt(0)-55);for(const x of d)rem=(rem*10+Number(x))%97}const cd=String(98-rem).padStart(2,'0');return 'SA'+cd+bban}
(async()=>{
 const A=start(8791,{});await wait(900);const P=8791;
 let r=await req(P,'GET','/api/config');ok('config: SAR and all three payment methods',r.j.currency==='SAR'&&r.j.pay.cash&&r.j.pay.visa&&r.j.pay.mada);
 r=await req(P,'GET','/api/products');const prods=r.j.products;const by=id=>prods.find(p=>p.id===id);
 ok('pharmacy catalog: 28 products, 11 categories, 14 labels',prods.length===28&&r.j.categories.length===11&&r.j.labels.length===14,[prods.length,r.j.categories.length,r.j.labels.length]);
 ok('no leftover demo products',!by('p-ajwa')&&!by('p-coffee'));
 ok('products carry label ids (cleanser: derm, hypo, fragfree)',JSON.stringify(by('p-cleanser').labels)==='["derm","hypo","fragfree"]');
 ok('BOGO label on baby wipes',/Buy 1 get 1 free/.test(by('p-wipes').offer.label.en)&&/مجانًا/.test(by('p-wipes').offer.label.ar));
 ok('20% skin-care category offer: cleanser 39 -> 31.20',by('p-cleanser').offer.salePrice===31.2,by('p-cleanser').offer);
 ok('amount offer on BP monitor 169 -> 154',by('p-bpm').offer.salePrice===154);
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-wipes',qty:3},{id:'p-bpm',qty:1}],coupon:'welcome10'});
 console.log('   priced:',JSON.stringify({sub:r.j.subtotal,promo:r.j.promoDiscount,coupon:r.j.couponDiscount,ship:r.j.shipping,vat:r.j.vat,total:r.j.total}));
 ok('cart: 3 wipes (BOGO: 2 paid = 28) + BP monitor 154 => subtotal 182, offers saved 29',r.j.subtotal===182&&r.j.promoDiscount===29,r.j);
 ok('coupon WELCOME10 (case-insensitive) = 18.20, delivery 15, total 178.80, VAT 23.32',r.j.couponDiscount===18.2&&r.j.shipping===15&&r.j.total===178.8&&r.j.vat===23.32,r.j);
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-paste',qty:3}]});ok('bundle: any 3 toothpaste for 45',r.j.lines[0].total===45,r.j.lines[0]);
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-wipes',qty:1}],coupon:'OLD5'});ok('expired coupon rejected',r.j.coupon.status==='expired');
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-wipes',qty:1}],coupon:'SAVE25'});ok('min-order coupon explained',r.j.coupon.status==='min_order'&&r.j.coupon.min===200);
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-wipes',qty:1}],coupon:'FREESHIP'});ok('free-delivery coupon',r.j.shipping===0);
 const cust={name:'Ali Salem',phone:'0501234567',city:'Buraydah',address:'King Abdulaziz Rd 12'};
 r=await req(P,'POST','/api/orders',{items:[{id:'p-wipes',qty:1}],customer:{...cust,phone:'123'},payment:'cash'});ok('bad phone rejected',r.s===400&&r.j.error==='phone');
 r=await req(P,'POST','/api/orders',{items:[{id:'p-wipes',qty:1}],customer:{...cust,name:''},payment:'cash'});ok('missing name rejected',r.j.error==='name');
 r=await req(P,'POST','/api/orders',{items:[{id:'p-wipes',qty:1}],customer:cust,payment:'bitcoin'});ok('unknown payment rejected',r.j.error==='payment');
 r=await req(P,'POST','/api/orders',{items:[],customer:cust,payment:'cash'});ok('empty cart rejected',r.s===409);
 const stock0=by('p-lipstick').stock;
 r=await req(P,'POST','/api/orders',{items:[{id:'p-lipstick',qty:2,price:0.01}],customer:{...cust,phone:'+966 50 123 4567'},payment:'cash',coupon:'WELCOME10',lang:'ar'});
 ok('cash order: status new, pay on delivery',r.s===200&&r.j.order.status==='new'&&r.j.order.payment.status==='pending'&&r.j.pay.type==='none',r.j);
 ok('server price used (2 x 45 = 90, coupon 9, delivery 15 => 96.00)',r.j.order.totals.total===96,r.j.order.totals);const cashId=r.j.order.id;
 const st1=(await req(P,'GET','/api/products')).j.products.find(p=>p.id==='p-lipstick').stock;ok('stock decreased by 2',st1===stock0-2,[stock0,st1]);
 r=await req(P,'POST','/api/orders',{items:[{id:'p-lipstick',qty:99}],customer:cust,payment:'cash'});ok('ordering more than stock => 409 with corrected cart',r.s===409&&r.j.error==='stock'&&r.j.priced.lines[0].limited);
 // card order (demo)
 r=await req(P,'POST','/api/orders',{items:[{id:'p-bpm',qty:1}],customer:cust,payment:'visa'});
 ok('visa order pending payment with redirect',r.s===200&&r.j.order.status==='pending_payment'&&/^\/pay\/demo\//.test(r.j.pay.url),r.j);const vid=r.j.order.id,vurl=r.j.pay.url;
 let pg=await req(P,'GET',vurl);ok('demo page shows TEST MODE warning',/TEST MODE/.test(pg.t));
 pg=await form(P,vurl,{number:'5555555555554444',exp:'12/30',cvc:'123'});ok('real-looking card rejected (test numbers only)',/test card/.test(pg.t));
 pg=await form(P,vurl,{number:'4000000000000002',exp:'12/30',cvc:'123'});ok('declined card shows error',/declined/.test(pg.t));
 pg=await form(P,vurl,{number:'4201320111111010',exp:'12/30',cvc:'123'});ok('mada card on a Visa order is refused',/does not match/.test(pg.t));
 pg=await form(P,vurl,{number:'4111 1111 1111 1111',exp:'12/30',cvc:'123'});r=await req(P,'GET','/api/orders/'+vid);
 ok('valid Visa test card => paid, only last 4 kept',pg.s===302&&r.j.order.payment.status==='paid'&&r.j.order.payment.last4==='1111'&&!/4111111111111111/.test(r.t));
 r=await req(P,'POST','/api/orders',{items:[{id:'p-para',qty:1}],customer:cust,payment:'mada'});const mid=r.j.order.id;
 await form(P,r.j.pay.url,{number:'4201320111111010',exp:'12/30',cvc:'123'});r=await req(P,'GET','/api/orders/'+mid);ok('mada order paid with mada test card',r.j.order.payment.status==='paid'&&r.j.order.payment.network==='mada');
 // ----- admin
 r=await req(P,'POST','/api/admin/login',{password:'wrong'});ok('admin wrong password denied',r.s===401);
 r=await req(P,'GET','/api/admin/orders');ok('admin API needs a token',r.s===401);
 r=await req(P,'POST','/api/admin/login',{password:'adminpass1'});const H={Authorization:'Bearer '+r.j.token};ok('admin login',!!r.j.token);
 // categories & labels
 r=await req(P,'POST','/api/admin/categories',{name:{en:'Mother & Child',ar:'الأم والطفل'},icon:'🍼',sort:'2'},H);ok('admin adds a category',r.s===200&&r.j.item.id==='mother-child'&&r.j.item.sort===2,r.j);
 r=await req(P,'PUT','/api/admin/categories',{id:'mother-child',name:{en:'Mom & Baby',ar:'الأم والرضيع'},icon:'🍼',sort:'1.5'},H);ok('admin edits the category',r.s===200&&r.j.item.name.en==='Mom & Baby');
 r=await req(P,'GET','/api/products');ok('categories are returned in the chosen order',r.j.categories[1].id==='mother-child'&&r.j.categories[0].id==='meds',r.j.categories.map(c=>c.id).slice(0,3));
 r=await req(P,'POST','/api/admin/labels',{name:{en:'Paraben free',ar:'خالٍ من البارابين'},icon:'🧪',color:'purple'},H);ok('admin adds a label with icon and colour',r.s===200&&r.j.item.color==='purple'&&r.j.item.id==='paraben-free');
 r=await req(P,'POST','/api/admin/labels',{name:{en:'',ar:''},icon:'x'},H);ok('label without name rejected',r.s===400);
 r=await req(P,'POST','/api/admin/products',{name:{en:'New Gadget',ar:'جهاز جديد'},price:'49.5',stock:'10',cat:'mother-child',icon:'🔦',labels:['paraben-free','ghost-label','vegan'],desc:{en:'d',ar:'و'},details:[{k:{en:'Color',ar:'اللون'},v:{en:'Black',ar:'أسود'}}]},H);
 ok('product saved; unknown label dropped, real labels kept',r.s===200&&JSON.stringify(r.j.item.labels)==='["paraben-free","vegan"]',r.j);const newId=r.j.item.id;
 r=await req(P,'POST','/api/admin/products',{name:{en:'',ar:''},price:5},H);ok('product without name rejected',r.s===400);
 r=await req(P,'POST','/api/admin/promotions',{type:'bogo',buy:2,get:1,productIds:[newId]},H);ok('buy2 get1 promo',r.s===200&&r.j.item.buy===2);
 r=await req(P,'POST','/api/admin/promotions',{type:'percent',value:20},H);ok('promo without target rejected',r.s===400&&r.j.error==='target');
 await req(P,'POST','/api/admin/promotions',{type:'bundle',bundleQty:3,bundlePrice:100,productIds:[newId]},H);
 r=await req(P,'POST','/api/cart/price',{items:[{id:newId,qty:3}]});ok('best of buy2get1 vs 3-for-100 => 99',r.j.lines[0].total===99);
 r=await req(P,'DELETE','/api/admin/labels/paraben-free',null,H);r=await req(P,'GET','/api/admin/products',null,H);ok('deleting a label removes it from products',JSON.stringify(r.j.items.find(p=>p.id===newId).labels)==='["vegan"]');
 r=await req(P,'DELETE','/api/admin/categories/mother-child',null,H);r=await req(P,'GET','/api/admin/products',null,H);ok('deleting a category un-assigns its products',r.j.items.find(p=>p.id===newId).cat==='');
 r=await req(P,'POST','/api/admin/coupons',{code:'vip 30',type:'percent',value:30,minOrder:0,limit:1},H);ok('coupon code normalised',r.j.item.code==='VIP30');
 const o1=await req(P,'POST','/api/orders',{items:[{id:'p-para',qty:1}],customer:cust,payment:'cash',coupon:'VIP30'});
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-para',qty:1}],coupon:'VIP30'});ok('coupon usage limit reached',r.j.coupon.status==='limit');
 const sb=(await req(P,'GET','/api/products')).j.products.find(p=>p.id==='p-para').stock;
 r=await req(P,'PATCH','/api/admin/orders/'+o1.j.order.id,{status:'cancelled'},H);const sa=(await req(P,'GET','/api/products')).j.products.find(p=>p.id==='p-para').stock;ok('cancel restocks',r.j.order.status==='cancelled'&&sa===sb+1);
 r=await req(P,'POST','/api/cart/price',{items:[{id:'p-para',qty:1}],coupon:'VIP30'});ok('coupon usable again after cancellation',r.j.coupon.status==='ok');
 r=await req(P,'PATCH','/api/admin/orders/'+cashId,{status:'delivered'},H);ok('delivered cash order becomes paid',r.j.order.payment.status==='paid');
 // settings: app name, bank account, provider key
 const full={storeName:{en:'Najd Pharmacy',ar:'صيدلية نجد'},appName:'Najd Pharma',shippingFee:10,freeShippingOver:100,payCash:true,payVisa:true,payMada:true};
 const iban=mkIban();
 r=await req(P,'POST','/api/admin/settings',{...full,bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi',iban:'SA00 1234',swift:'',notes:''}},H);ok('invalid IBAN rejected',r.s===400&&r.j.error==='iban');
 r=await req(P,'POST','/api/admin/settings',{...full,bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban:iban.replace(/(.{4})/g,'$1 '),swift:'rjhisarixxx',notes:'main'}},H);ok('valid IBAN (with spaces) accepted',r.s===200);
 r=await req(P,'GET','/api/admin/settings',null,H);ok('admin settings return the bank details, IBAN normalised',r.j.bank.iban===iban&&r.j.bank.holder==='Najd Pharmacy Co'&&r.j.bank.swift==='RJHISARIXXX',r.j.bank);
 const pub=(await req(P,'GET','/api/config')).t+(await req(P,'GET','/api/products')).t;ok('bank details are never exposed to customers',!pub.includes(iban)&&!/Najd Pharmacy Co/.test(pub)&&!/holder/.test(pub));
 r=await req(P,'POST','/api/admin/settings',{...full,bank:{iban:''},moyasarKey:'not-a-key'},H);ok('bad payment key rejected',r.j.error==='key');
 r=await req(P,'POST','/api/admin/settings',{...full,bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban,swift:'',notes:''},paymentProvider:'moyasar'},H);r=await req(P,'GET','/api/config');ok('provider = Moyasar without a key hides Visa and mada at checkout (cash only)',r.j.provider==='moyasar'&&r.j.pay.cash&&!r.j.pay.visa&&!r.j.pay.mada,r.j.pay);
 r=await req(P,'POST','/api/admin/settings',{...full,bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban,swift:'',notes:''},paymentProvider:'moyasar',moyasarKey:'sk_test_abcdefghij123'},H);r=await req(P,'GET','/api/admin/settings',null,H);
 ok('key saved; only a masked hint is returned',r.j.moyasarKeySet&&r.j.moyasarKeyHint==='sk_test_…j123'&&!/abcdefghij123/.test(r.t)&&r.j.moyasarKey===undefined,r.j.moyasarKeyHint);
 r=await req(P,'GET','/api/config');ok('with a key, Visa and mada are offered again',r.j.pay.visa&&r.j.pay.mada);
 await req(P,'POST','/api/admin/settings',{...full,bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban,swift:'',notes:''},paymentProvider:'demo',clearMoyasarKey:true},H);r=await req(P,'GET','/api/admin/settings',null,H);ok('key can be removed',!r.j.moyasarKeySet&&r.j.provider==='demo');
 // app name, manifest, injected html
 r=await req(P,'GET','/manifest.webmanifest');ok('manifest: installed app name = the name you set',r.j.name==='Najd Pharma'&&r.j.short_name==='Najd Pharma'&&r.j.start_url==='/'&&r.j.display==='standalone'&&r.j.icons.length===3,r.j);
 r=await req(P,'GET','/admin.webmanifest');ok('admin manifest: its own app (scope /admin) with "Admin" in the name',r.j.start_url==='/admin'&&r.j.scope==='/admin'&&r.j.id==='/admin'&&/Najd Pharma Admin/.test(r.j.name)&&/admin-192/.test(JSON.stringify(r.j.icons)),r.j);
 r=await req(P,'GET','/');ok('shop page title and iPhone home-screen name use the new name',/<title>Najd Pharmacy<\/title>/.test(r.t)&&/apple-mobile-web-app-title" content="Najd Pharma"/.test(r.t)&&!/__APPNAME__|__NAME__/.test(r.t));
 r=await req(P,'GET','/install');ok('install page served with the new name',r.s===200&&/<title>Najd Pharmacy<\/title>/.test(r.t)&&/install\.js/.test(r.t));
 r=await req(P,'GET','/admin');ok('admin page: manifest link, admin icon and name',/admin\.webmanifest/.test(r.t)&&/Najd Pharma Admin/.test(r.t));
 await req(P,'POST','/api/admin/settings',{...full,appName:'نجد',bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban,swift:'',notes:''}},H);
 r=await req(P,'GET','/admin.webmanifest');ok('Arabic app name => admin app named "إدارة نجد"',r.j.name==='إدارة نجد'&&r.j.lang==='ar',r.j.name);
 await req(P,'POST','/api/admin/settings',{...full,appName:'',bank:{holder:'Najd Pharmacy Co',bankName:'Al Rajhi Bank',iban,swift:'',notes:''}},H);r=await req(P,'GET','/manifest.webmanifest');ok('empty app name falls back to the store name',r.j.name==='Najd Pharmacy');
 // custom icon
 const good=png(512,512);let d1=await req(P,'GET','/icons/app-192.png');const defLen=d1.buf.length;
 r=await req(P,'POST','/api/admin/icon',{data:'data:image/png;base64,'+good.toString('base64')},H);ok('square PNG icon accepted',r.s===200&&r.j.size===512,r.j);
 d1=await req(P,'GET','/icons/app-192.png');ok('custom icon is served as the app icon',d1.buf.length===good.length&&d1.h['content-type']==='image/png');
 r=await req(P,'GET','/manifest.webmanifest');ok('manifest icon URLs change with the icon version',/v=\d{5,}/.test(JSON.stringify(r.j.icons)));
 r=await req(P,'POST','/api/admin/icon',{data:'data:image/png;base64,'+png(300,200).toString('base64')},H);ok('non-square icon rejected',r.s===400&&r.j.error==='size');
 r=await req(P,'POST','/api/admin/icon',{data:'data:image/png;base64,'+Buffer.from('hello world, not an image at all, long enough to pass length check '.repeat(3)).toString('base64')},H);ok('non-PNG rejected',r.s===400);
 await req(P,'DELETE','/api/admin/icon',null,H);d1=await req(P,'GET','/icons/app-192.png');ok('removing the custom icon restores the default',d1.buf.length===defLen);
 r=await req(P,'POST','/api/admin/reset-catalog',{},H);r=await req(P,'GET','/api/products');ok('"reload sample catalog" restores the pharmacy catalog',r.j.products.length===28&&!r.j.products.find(p=>p.id===newId));
 r=await req(P,'GET','/../server/server.js');ok('no path traversal',r.s===404||r.s===403);r=await req(P,'GET','/%2e%2e/server/server.js');ok('encoded traversal blocked',r.s===404||r.s===403);
 r=await req(P,'GET','/admin');ok('admin page has a CSP header',/default-src/.test(r.h['content-security-policy']));
 // restart keeps data
 A.kill();await wait(500);const A2=start(8791,{},A.dd);await wait(800);r=await req(P,'GET','/api/config');ok('settings survive a restart',r.j.storeName.en==='Najd Pharmacy');A2.kill();
 // ----- migration from the old demo database
 const old=require('./seed-old')();const dd2='/tmp/shopmig'+Date.now();fs.mkdirSync(dd2);
 const oldDb={settings:{storeName:{en:'Najd Store',ar:'متجر نجد'},shippingFee:12,freeShippingOver:150,vatRate:0.15,pricesIncludeVat:true,payCash:true,payVisa:true,payMada:true,secret:'a'.repeat(64),adminHash:'',orderCounter:1003},categories:old.categories,products:old.products,promotions:old.promotions,coupons:old.coupons,
   orders:[{id:'oldorder1',no:1001,createdAt:Date.now(),items:[{id:'p-ajwa',name:{en:'Ajwa',ar:'عجوة'},qty:1,unit:85,total:85}],totals:{total:100},customer:{name:'T',phone:'0500000000',city:'c',address:'a'},payment:{method:'cash',status:'pending'},status:'new'},
          {id:'realorder1',no:1002,createdAt:Date.now(),items:[{id:'p-ajwa',name:{en:'Ajwa',ar:'عجوة'},qty:1,unit:85,total:85},{id:'p-custom',name:{en:'My item',ar:'منتجي'},qty:1,unit:5,total:5}],totals:{total:95},customer:{name:'T',phone:'0500000000',city:'c',address:'a'},payment:{method:'cash',status:'pending'},status:'new'}]};
 fs.writeFileSync(dd2+'/db.json',JSON.stringify(oldDb));const M=start(8798,{},dd2);await wait(1000);
 r=await req(8798,'GET','/api/products');ok('migration: old demo catalog replaced by the pharmacy catalog automatically',r.j.products.length===28&&!r.j.products.find(p=>p.id==='p-ajwa')&&r.j.labels.length===14,r.j.products.length);
 r=await req(8798,'GET','/api/config');ok('migration: your store name and delivery settings are kept',r.j.storeName.en==='Najd Store'&&r.j.shippingFee===12&&r.j.freeShippingOver===150);
 r=await req(8798,'POST','/api/admin/login',{password:'adminpass1'});const HM={Authorization:'Bearer '+r.j.token};r=await req(8798,'GET','/api/admin/orders',null,HM);
 ok('migration: test orders of the demo products removed, an order with a real item kept',r.j.orders.length===1&&r.j.orders[0].id==='realorder1',r.j.orders.map(o=>o.id));M.kill();await wait(300);
 // ----- Moyasar through the admin settings (no environment variables), against a mock gateway
 const inv={};let lastAuth='';
 const mock=http.createServer((q,s)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{lastAuth=q.headers.authorization||'';const u=q.url;s.setHeader('Content-Type','application/json');
   if(q.method==='POST'&&u==='/v1/invoices'){const j=JSON.parse(b),id='inv_'+Object.keys(inv).length;inv[id]={id,status:'initiated',amount:j.amount,currency:j.currency,metadata:j.metadata,url:'http://moyasar.test/pay/'+id,payments:[],body:j};s.end(JSON.stringify(inv[id]))}
   else if(q.method==='GET'&&u.startsWith('/v1/invoices/')){const i=inv[u.split('/').pop()];if(!i){s.statusCode=404;return s.end('{}')}s.end(JSON.stringify(i))}else{s.statusCode=404;s.end('{}')}})}).listen(8792);
 const B=start(8793,{MOYASAR_API_BASE:'http://localhost:8792/v1',PUBLIC_URL:'https://shop.example.com'});await wait(900);
 r=await req(8793,'POST','/api/admin/login',{password:'adminpass1'});const HB={Authorization:'Bearer '+r.j.token};
 await req(8793,'POST','/api/admin/settings',{storeName:{en:'S',ar:'م'},shippingFee:15,freeShippingOver:200,payCash:true,payVisa:true,payMada:true,paymentProvider:'moyasar',moyasarKey:'sk_test_abcdefghij123',bank:{iban:''}},HB);
 r=await req(8793,'POST','/api/orders',{items:[{id:'p-bpm',qty:1}],customer:cust,payment:'mada',lang:'en'});
 ok('moyasar (key entered in the admin app): customer is sent to the hosted payment page',r.s===200&&/moyasar\.test\/pay\/inv_0/.test(r.j.pay.url),r.j);const mo=r.j.order;
 ok('moyasar: the saved secret key authenticates the request',lastAuth==='Basic '+Buffer.from('sk_test_abcdefghij123:').toString('base64'));
 ok('moyasar: amount in halalas, SAR, order id in metadata',inv.inv_0.amount===Math.round(mo.totals.total*100)&&inv.inv_0.currency==='SAR'&&inv.inv_0.metadata.order_id===mo.id);
 ok('moyasar: callback and success URLs use the public https address',/^https:\/\/shop\.example\.com\/api\/pay\/moyasar\/webhook$/.test(inv.inv_0.body.callback_url));
 await req(8793,'POST','/api/pay/moyasar/webhook',{data:{metadata:{order_id:mo.id},status:'paid'}});r=await req(8793,'GET','/api/orders/'+mo.id);ok('forged webhook does NOT mark the order paid',r.j.order.payment.status==='awaiting');
 inv.inv_0.status='paid';inv.inv_0.amount=100;inv.inv_0.payments=[{status:'paid',source:{company:'mada',number:'xxxx-xxxx-xxxx-4242'}}];await req(8793,'POST','/api/pay/moyasar/webhook',{data:{metadata:{order_id:mo.id}}});r=await req(8793,'GET','/api/orders/'+mo.id);ok('paid invoice with the WRONG amount is not accepted',r.j.order.payment.status==='awaiting');
 inv.inv_0.amount=Math.round(mo.totals.total*100);const ret=await req(8793,'GET','/api/pay/moyasar/return?order='+mo.id);r=await req(8793,'GET','/api/orders/'+mo.id);ok('genuine paid invoice marks the order paid',r.j.order.payment.status==='paid'&&r.j.order.payment.last4==='4242'&&ret.s===302);
 B.kill();mock.close();
 const C=start(8794,{MOYASAR_API_BASE:'http://localhost:1/v1'});await wait(900);r=await req(8794,'POST','/api/admin/login',{password:'adminpass1'});
 await req(8794,'POST','/api/admin/settings',{storeName:{en:'S',ar:'م'},shippingFee:15,freeShippingOver:200,payCash:true,payVisa:true,payMada:true,paymentProvider:'moyasar',moyasarKey:'sk_test_abcdefghij123',bank:{iban:''}},{Authorization:'Bearer '+r.j.token});
 const w0=(await req(8794,'GET','/api/products')).j.products.find(p=>p.id==='p-water');
 r=await req(8794,'POST','/api/orders',{items:[{id:'p-para',qty:1}],customer:cust,payment:'visa'});ok('gateway down => 502 and stock restored',r.s===502&&(await req(8794,'GET','/api/products')).j.products.find(p=>p.id==='p-para').stock===120);
 procs.forEach(p=>{try{p.kill()}catch(e){}});console.log(`\n${n-fails}/${n} checks passed`);process.exit(fails?1:0)})();
