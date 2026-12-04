'use strict';
/* Payment providers. Card numbers are never handled by the shop itself in production:
   - "demo": a built-in test payment page (test cards only) so the whole flow can be tried without an account.
   - "moyasar": hosted checkout by Moyasar (mada, Visa, Mastercard). The customer pays on Moyasar's page and the
     server confirms the payment by asking Moyasar for the invoice (it never trusts the browser). */
const https = require('https'), http = require('http');
const { H } = require('./pricing');

function luhn(n) { let s = 0, d = false; for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; } return n.length >= 13 && s % 10 === 0; }
const DEMO = { visa: ['4111111111111111', '4242424242424242'], mada: ['4201320111111010'], decline: ['4000000000000002'] };

function request(url, opt, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url), lib = u.protocol === 'http:' ? http : https;
    const r = lib.request(u, { method: opt.method || 'GET', headers: opt.headers || {}, timeout: 20000 }, res => {
      let b = ''; res.on('data', c => b += c); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (e) {} resolve({ status: res.statusCode, json: j, text: b }); });
    });
    r.on('error', reject); r.on('timeout', () => r.destroy(new Error('timeout')));
    if (body) r.write(body); r.end();
  });
}
const cfg = (st) => ({
  provider: (process.env.PAYMENT_PROVIDER || (st && st.paymentProvider) || 'demo').toLowerCase(),
  key: process.env.MOYASAR_SECRET_KEY || (st && st.moyasarKey) || '',
  api: (process.env.MOYASAR_API_BASE || 'https://api.moyasar.com/v1').replace(/\/+$/, ''),
  base: (process.env.PUBLIC_URL || '').replace(/\/+$/, '')
});
const auth = k => 'Basic ' + Buffer.from(k + ':').toString('base64');

async function createCardPayment(order, baseUrl, st) {
  const c = cfg(st);
  if (c.provider === 'moyasar') {
    if (!c.key) throw new Error('the Moyasar secret key is not set');
    const base = c.base || baseUrl;
    const body = JSON.stringify({ amount: H(order.totals.total), currency: 'SAR', description: 'Order #' + order.no,
      callback_url: base + '/api/pay/moyasar/webhook', success_url: base + '/api/pay/moyasar/return?order=' + order.id,
      back_url: base + '/#/order/' + order.id, metadata: { order_id: order.id, order_no: String(order.no) } });
    const r = await request(c.api + '/invoices', { method: 'POST', headers: { Authorization: auth(c.key), 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } }, body);
    if (r.status >= 300 || !r.json || !r.json.url) throw new Error('payment provider error ' + r.status);
    return { provider: 'moyasar', ref: r.json.id, url: r.json.url };
  }
  return { provider: 'demo', ref: 'demo-' + order.id, url: '/pay/demo/' + order.id };
}
/* ask Moyasar whether the invoice is really paid, for the right amount, for this order */
async function verifyMoyasar(order, st) {
  const c = cfg(st);
  if (!order.payment.ref) return { paid: false };
  const r = await request(c.api + '/invoices/' + encodeURIComponent(order.payment.ref), { headers: { Authorization: auth(c.key) } });
  const inv = r.json;
  if (r.status !== 200 || !inv) return { paid: false, error: true };
  const ok = inv.status === 'paid' && inv.amount === H(order.totals.total) && inv.currency === 'SAR' && inv.metadata && inv.metadata.order_id === order.id;
  const pay = (inv.payments || []).find(p => p.status === 'paid') || {};
  const src = pay.source || {};
  return { paid: ok, status: inv.status, network: src.company || '', last4: (src.number || '').slice(-4) };
}
module.exports = { createCardPayment, verifyMoyasar, luhn, DEMO, cfg, request };
