'use strict';
/* One-click launcher: starts the store, gives it a temporary https address (free Cloudflare quick tunnel),
   and opens START-HERE.html with QR codes so the store can be opened and installed on a phone.
   Usage: node launcher.js            (or double-click START-STORE.bat on Windows)
          node launcher.js --reset-password */
const fs = require('fs'), path = require('path'), http = require('http'), https = require('https'), os = require('os');
const { spawn, spawnSync } = require('child_process');
const QR = require('./server/qr.js');
const ROOT = __dirname, DATA = process.env.DATA_DIR || path.join(ROOT, 'data'), PORT = +process.env.PORT || 8080, TOOLS = path.join(ROOT, 'tools');
const WIN = process.platform === 'win32', log = m => console.log(m);
fs.mkdirSync(DATA, { recursive: true }); fs.mkdirSync(TOOLS, { recursive: true });
const children = [];
function bye(code) { children.forEach(c => { try { c.kill(); } catch (e) {} }); process.exit(code || 0); }
process.on('SIGINT', () => bye(0)); process.on('SIGTERM', () => bye(0));

/* ---- admin password: chosen once, kept in data/admin-password.txt ---- */
const PWF = path.join(DATA, 'admin-password.txt'), firstRun = !fs.existsSync(path.join(DATA, 'db.json')), reset = process.argv.includes('--reset-password');
const env = Object.assign({}, process.env, { PORT: String(PORT), DATA_DIR: DATA });
function newPassword() { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 8; i++) s += a[require('crypto').randomInt(a.length)]; return s; }
let adminPw = '', pwNote = '';
if (firstRun || reset || !fs.existsSync(PWF)) { adminPw = newPassword(); fs.writeFileSync(PWF, adminPw); env.ADMIN_PASSWORD = adminPw; pwNote = reset ? 'new' : 'first'; }
else { adminPw = fs.readFileSync(PWF, 'utf8').trim(); pwNote = 'saved'; }

/* ---- helpers ---- */
const get = (url, cb) => { const req = http.get(url, r => { r.resume(); cb(r.statusCode === 200); }); req.on('error', () => cb(false)); req.setTimeout(2000, () => { req.destroy(); cb(false); }); };
function waitFor(url, tries, done) { get(url, ok => { if (ok) return done(true); if (tries <= 0) return done(false); setTimeout(() => waitFor(url, tries - 1, done), 500); }); }
function download(url, dest, cb, hops) {
  if ((hops || 0) > 6) return cb(new Error('too many redirects'));
  https.get(url, { headers: { 'User-Agent': 'store-launcher' } }, r => {
    if ([301, 302, 303, 307, 308].includes(r.statusCode) && r.headers.location) { r.resume(); return download(r.headers.location, dest, cb, (hops || 0) + 1); }
    if (r.statusCode !== 200) { r.resume(); return cb(new Error('HTTP ' + r.statusCode)); }
    const f = fs.createWriteStream(dest); r.pipe(f); f.on('finish', () => f.close(() => cb(null))); f.on('error', cb);
  }).on('error', cb);
}
function findCloudflared() {
  if (process.env.CLOUDFLARED_BIN) return process.env.CLOUDFLARED_BIN;
  const local = path.join(TOOLS, WIN ? 'cloudflared.exe' : 'cloudflared'); if (fs.existsSync(local)) return local;
  const r = spawnSync(WIN ? 'where' : 'which', ['cloudflared'], { encoding: 'utf8' }); if (r.status === 0 && r.stdout.trim()) return r.stdout.split(/\r?\n/)[0].trim();
  if (WIN) for (const p of ['C:\\Program Files (x86)\\cloudflared\\cloudflared.exe', 'C:\\Program Files\\cloudflared\\cloudflared.exe']) if (fs.existsSync(p)) return p;
  return '';
}
function ensureCloudflared(cb) {
  const f = findCloudflared(); if (f) return cb(null, f);
  const arch = os.arch() === 'arm64' ? 'arm64' : 'amd64';
  const asset = WIN ? 'cloudflared-windows-amd64.exe' : process.platform === 'linux' ? 'cloudflared-linux-' + arch : '';
  if (!asset) return cb(new Error('Please install cloudflared (on a Mac: brew install cloudflared) and run this again.'));
  const dest = path.join(TOOLS, WIN ? 'cloudflared.exe' : 'cloudflared');
  log('  Downloading the free tool that creates your internet address (one time, about 30 MB)...');
  download('https://github.com/cloudflare/cloudflared/releases/latest/download/' + asset, dest, err => { if (err) return cb(new Error('Could not download it (' + err.message + '). Check your internet connection and try again.')); try { fs.chmodSync(dest, 0o755); } catch (e) {} cb(null, dest); });
}
function qrSvg(text, px) {
  let q, n; for (n = 3; n <= 20; n++) { try { q = new QR(n, 0); q.addData(text); q.make(); break; } catch (e) { q = null; } }
  const c = q.getModuleCount(); let d = '';
  for (let r = 0; r < c; r++) for (let k = 0; k < c; k++) if (q.isDark(r, k)) d += 'M' + (k + 4) + ' ' + (r + 4) + 'h1v1h-1z';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${c + 8} ${c + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function writePage(url) {
  const admin = url + '/admin', inst = url + '/install';
  const pwEn = pwNote === 'saved' ? `Password: <b dir="ltr">${esc(adminPw)}</b><br><small>(If you changed the password in Settings, use your new one.)</small>` : `Password: <b dir="ltr">${esc(adminPw)}</b><br><small>Change it in Settings after you sign in.</small>`;
  const pwAr = pwNote === 'saved' ? `كلمة المرور: <b dir="ltr">${esc(adminPw)}</b><br><small>(إذا غيّرتها من الإعدادات فاستخدم كلمتك الجديدة.)</small>` : `كلمة المرور: <b dir="ltr">${esc(adminPw)}</b><br><small>غيّرها من الإعدادات بعد الدخول.</small>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your store is ready | متجرك جاهز</title>
<style>body{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f4f2ed;color:#1d2b27;margin:0;padding:20px}.w{max-width:900px;margin:auto}h1{color:#0f6b57;font-size:30px;margin:0 0 4px}.sub{color:#555;margin-bottom:18px;font-size:18px}
.g{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:760px){.g{grid-template-columns:1fr}}.c{background:#fff;border-radius:16px;padding:20px;box-shadow:0 1px 4px #0001}.c h2{margin:0 0 10px;font-size:20px}.n{display:inline-block;background:#0f6b57;color:#fff;border-radius:50%;width:30px;height:30px;text-align:center;line-height:30px;margin-inline-end:8px}
.q{text-align:center;margin:10px 0}.q svg{width:230px;height:230px;border:1px solid #ddd;border-radius:8px}.u{word-break:break-all;background:#e3f3ee;border-radius:8px;padding:8px;font-size:15px;direction:ltr;text-align:left}li{margin:8px 0;line-height:1.5}.ar{direction:rtl;text-align:right}.warn{background:#fff3cd;border:1px solid #e0c36a;border-radius:12px;padding:12px;margin-top:16px;font-size:15px}</style></head><body><div class="w">
<h1>✔ Your store is ready &nbsp;|&nbsp; متجرك جاهز</h1><div class="sub">Keep the black window open while the store is in use. &nbsp;|&nbsp; أبقِ النافذة السوداء مفتوحة أثناء استخدام المتجر.</div>
<div class="g"><div class="c"><h2><span class="n">1</span>Open the store on your phone</h2><div class="q">${qrSvg(inst, 230)}</div><p>Open the phone <b>camera</b>, point it at this square, and tap the link that appears. The page installs the app (one tap on Android). Send customers this same QR code or link:</p><div class="u">${esc(inst)}</div></div>
<div class="c ar"><h2><span class="n">1</span>افتح المتجر على هاتفك</h2><div class="q">${qrSvg(inst, 230)}</div><p>افتح <b>كاميرا</b> الهاتف ووجّهها نحو هذا المربع ثم اضغط على الرابط الذي يظهر. تقوم الصفحة بتثبيت التطبيق (بضغطة واحدة على أندرويد). أرسل للعملاء نفس رمز QR أو الرابط:</p><div class="u">${esc(inst)}</div></div></div>
<div class="g" style="margin-top:16px"><div class="c"><h2><span class="n">2</span>Install it like an app</h2><ul><li><b>Android (Chrome):</b> tap the green <b>Install app</b> button on the page.</li><li><b>iPhone (Safari):</b> the page shows two short steps: <b>Share</b>, then <b>Add to Home Screen</b>.</li></ul><p>The first screen asks you to choose Arabic or English.</p></div>
<div class="c ar"><h2><span class="n">2</span>ثبّته مثل أي تطبيق</h2><ul><li><b>أندرويد (كروم):</b> اضغط على الزر الأخضر <b>تثبيت التطبيق</b> في الصفحة.</li><li><b>آيفون (سفاري):</b> تعرض الصفحة خطوتين قصيرتين: <b>مشاركة</b> ثم <b>إضافة إلى الشاشة الرئيسية</b>.</li></ul><p>تطلب الشاشة الأولى اختيار العربية أو الإنجليزية.</p></div></div>
<div class="g" style="margin-top:16px"><div class="c"><h2><span class="n">3</span>Manage the store (you)</h2><div class="q">${qrSvg(admin, 200)}</div><p>Scan this too, or open:</p><div class="u">${esc(admin)}</div><p>${pwEn}</p><p>There you add products, offers, coupons, categories and labels, and follow the orders. Open it on your phone and install the <b>admin app</b> the same way (menu &rarr; Install app).</p></div>
<div class="c ar"><h2><span class="n">3</span>إدارة المتجر (أنت)</h2><div class="q">${qrSvg(admin, 200)}</div><p>امسح هذا الرمز أيضًا، أو افتح:</p><div class="u">${esc(admin)}</div><p>${pwAr}</p><p>من هناك تضيف المنتجات والعروض والكوبونات والتصنيفات والملصقات وتتابع الطلبات. افتحه على هاتفك وثبّت <b>تطبيق الإدارة</b> بنفس الطريقة (القائمة &larr; تثبيت التطبيق).</p></div></div>
<div class="warn"><b>Good to know:</b> this address works only while this computer and the black window stay on, and it changes the next time you start. Card payments are in <b>test mode</b> (no real money): customers should pay <b>cash on delivery</b> until you connect a real payment provider. <br><span class="ar" style="display:block;margin-top:6px"><b>للعلم:</b> يعمل هذا العنوان فقط أثناء تشغيل هذا الحاسوب والنافذة السوداء، ويتغير عند التشغيل في المرة القادمة. الدفع بالبطاقة في <b>وضع تجريبي</b> (بدون أموال حقيقية): اطلب من العملاء <b>الدفع عند الاستلام</b> حتى تربط مزوّد دفع حقيقيًا.</span></div></div></body></html>`;
  const f = path.join(ROOT, 'START-HERE.html'); fs.writeFileSync(f, html); return f;
}
function openFile(f) { if (process.env.LAUNCHER_NO_OPEN) return; try { if (WIN) spawn('cmd', ['/c', 'start', '""', f], { detached: true, stdio: 'ignore' }).unref(); else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [f], { detached: true, stdio: 'ignore' }).unref(); } catch (e) {} }

/* ---- go ---- */
log('\n  Starting your store...');
const server = spawn(process.execPath, [path.join(ROOT, 'server', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] }); children.push(server);
server.stdout.on('data', () => {}); server.stderr.on('data', d => process.stderr.write(d)); server.on('exit', c => { log('\n  The store stopped (' + c + ').'); bye(1); });
waitFor('http://localhost:' + PORT + '/api/config', 30, ok => {
  if (!ok) { log('  The store did not start. Is another program using port ' + PORT + '?'); return bye(1); }
  log('  Store is running on this computer.');
  ensureCloudflared((err, bin) => {
    if (err) { log('\n  ' + err.message); return bye(1); }
    let shown = false;
    const startTunnel = () => {
      log('  Creating your internet address...');
      const t = spawn(bin, ['tunnel', '--url', 'http://localhost:' + PORT, '--no-autoupdate'], { stdio: ['ignore', 'pipe', 'pipe'] }); children.push(t);
      const timer = setTimeout(() => { if (!shown) { log('  Could not get an address in time. Check your internet connection and try again.'); bye(1); } }, 90000);
      const onData = d => { const m = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(d)); if (m && !t.url) { t.url = m[0]; clearTimeout(timer); shown = true; const f = writePage(t.url);
        log('\n  ================================================================'); log('   YOUR STORE IS READY'); log('   Store address : ' + t.url); log('   Install link  : ' + t.url + '/install   (send this to customers)'); log('   Admin panel   : ' + t.url + '/admin'); log('   Admin password: ' + adminPw + (pwNote === 'saved' ? '  (or the one you set in Settings)' : ''));
        log('  ================================================================'); log('\n  A page with QR codes opened in your browser (START-HERE.html).'); log('  Scan the QR code with your phone camera. Keep this window open.\n'); openFile(f); } };
      t.stdout.on('data', onData); t.stderr.on('data', onData);
      t.on('exit', () => { if (shown) { log('\n  The internet address stopped. Reconnecting in 5 seconds (you will get a NEW address)...'); setTimeout(startTunnel, 5000); } });
    };
    startTunnel();
  });
});
