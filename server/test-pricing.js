const {priceCart,checkCoupon}=require('./pricing');const assert=require('assert');
const db={settings:{shippingFee:15,freeShippingOver:200,vatRate:0.15,pricesIncludeVat:true},
 products:[{id:'a',price:10,cat:'c1',stock:50},{id:'b',price:25.5,cat:'c2',stock:3},{id:'c',price:100,cat:'c1',stock:9}],
 promotions:[{id:'p1',type:'bogo',buy:1,get:1,productIds:['a']},{id:'p2',type:'percent',value:20,categoryIds:['c2']},{id:'p3',type:'bundle',bundleQty:3,bundlePrice:20,productIds:['a']},{id:'p4',type:'amount',value:15,productIds:['c']},{id:'p5',type:'percent',value:50,productIds:['c'],end:'2000-01-01'}],
 coupons:[{code:'TEN',type:'percent',value:10,minOrder:50,maxDiscount:30},{code:'OFF20',type:'amount',value:20},{code:'SHIP',type:'free_shipping'},{code:'OLD',type:'percent',value:5,end:'2020-01-01'},{code:'LIM',type:'amount',value:5,limit:2,used:2},{code:'OFF',type:'amount',value:5,active:false}]};
const q=(items,c)=>priceCart(db,items,c,Date.parse('2026-06-01'));
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
t('bogo qty1 pays 10',()=>assert.equal(q([{id:'a',qty:1}]).lines[0].total,10));
t('bogo qty2 pays 10 (one free)',()=>{const r=q([{id:'a',qty:2}]).lines[0];assert.equal(r.total,10);assert.equal(r.promo.free,1)});
t('bogo qty3 vs bundle 3 for 20: best is 20 vs bogo 20 -> 20',()=>assert.equal(q([{id:'a',qty:3}]).lines[0].total,20));
t('qty4 bogo pays 20 (2 free), bundle would be 30 -> 20',()=>assert.equal(q([{id:'a',qty:4}]).lines[0].total,20));
t('qty5: bogo 30, bundle 20+20=40 -> 30',()=>assert.equal(q([{id:'a',qty:5}]).lines[0].total,30));
t('percent 20% on 25.50 x2 = 40.80',()=>assert.equal(q([{id:'b',qty:2}]).lines[0].total,40.8));
t('amount 15 off per unit on 100 x2 = 170 (expired 50% ignored)',()=>assert.equal(q([{id:'c',qty:2}]).lines[0].total,170));
t('stock limit',()=>{const l=q([{id:'b',qty:10}]).lines[0];assert.equal(l.qty,3);assert.ok(l.limited)});
t('unknown product flagged',()=>assert.ok(q([{id:'zz',qty:1}]).lines[0].unavailable));
t('shipping 15 below 200, free at/above 200 after discounts',()=>{assert.equal(q([{id:'c',qty:1}]).shipping,15);assert.equal(q([{id:'c',qty:3}]).shipping,0)});
t('coupon percent with min order and cap',()=>{const r=q([{id:'c',qty:9}],'ten');assert.equal(r.couponDiscount,30);assert.equal(r.coupon.status,'ok')});
t('coupon min_order',()=>{const r=q([{id:'a',qty:1}],'TEN');assert.equal(r.coupon.status,'min_order');assert.equal(r.couponDiscount,0);assert.equal(r.coupon.min,50)});
t('coupon amount never exceeds subtotal',()=>{const r=q([{id:'a',qty:1}],'OFF20');assert.equal(r.couponDiscount,10);assert.equal(r.total,15)});
t('coupon free shipping',()=>{const r=q([{id:'a',qty:1}],'SHIP');assert.equal(r.shipping,0)});
t('coupon expired / limit / inactive / invalid',()=>{assert.equal(q([{id:'a',qty:1}],'OLD').coupon.status,'expired');assert.equal(q([{id:'a',qty:1}],'LIM').coupon.status,'limit');assert.equal(q([{id:'a',qty:1}],'OFF').coupon.status,'inactive');assert.equal(q([{id:'a',qty:1}],'nope').coupon.status,'invalid')});
t('VAT included 15%: total 115 -> vat 15',()=>{const d2=JSON.parse(JSON.stringify(db));d2.settings.shippingFee=0;d2.products[0].price=115;const r=priceCart(d2,[{id:'a',qty:1}],'',1);assert.equal(r.total,115);assert.equal(r.vat,15)});
t('empty cart: no shipping',()=>{const r=q([]);assert.equal(r.total,0);assert.equal(r.shipping,0)});
t('qty merge + cap 99',()=>assert.equal(priceCart({...db,products:[{id:'a',price:1,cat:'x',stock:500}],promotions:[]},[{id:'a',qty:60},{id:'a',qty:60}],'').lines[0].qty,99));
console.log(n+' pricing tests passed');
