/* Install page: the link / QR code you send to customers. One tap on Android; two short steps on iPhone. */
(function () {
'use strict';
var sl = ''; try { sl = JSON.parse(localStorage.getItem('shop-lang') || '""'); } catch (e) {}
var ar = sl ? sl === 'ar' : /^ar/i.test(navigator.language || '');
var TX = { en: { title: 'Install the app', sub: 'Add it to your phone in one tap. Fast, and it works like any other app.', install: 'Install app', done: 'Installed ✔', doneSub: 'Open the app from your home screen.', open: 'Open the store', cont: 'Continue in the browser',
    iosT: 'Install on iPhone', ios1: 'Tap the <span class="sh">Share</span> button (the square with an arrow) at the bottom of Safari.', ios2: 'Scroll and tap <b>Add to Home Screen</b>.', ios3: 'Tap <b>Add</b>. The app appears on your home screen.',
    manual: 'Open your browser menu (⋮) and tap <b>Install app</b> or <b>Add to Home screen</b>.', inapp: 'Please open this page in Chrome (Android) or Safari (iPhone) to install the app.', lang: 'العربية' },
  ar: { title: 'ثبّت التطبيق', sub: 'أضفه إلى هاتفك بضغطة واحدة. سريع ويعمل مثل أي تطبيق آخر.', install: 'تثبيت التطبيق', done: 'تم التثبيت ✔', doneSub: 'افتح التطبيق من شاشتك الرئيسية.', open: 'افتح المتجر', cont: 'المتابعة في المتصفح',
    iosT: 'التثبيت على آيفون', ios1: 'اضغط على زر <span class="sh">مشاركة</span> (المربع بسهم) أسفل شاشة سفاري.', ios2: 'مرّر ثم اضغط على <b>إضافة إلى الشاشة الرئيسية</b>.', ios3: 'اضغط <b>إضافة</b>. سيظهر التطبيق على شاشتك الرئيسية.',
    manual: 'افتح قائمة المتصفح (⋮) ثم اضغط على <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b>.', inapp: 'يرجى فتح هذه الصفحة في كروم (أندرويد) أو سفاري (آيفون) لتثبيت التطبيق.', lang: 'English' } };
var $ = function (s) { return document.querySelector(s); }, name = document.title, deferred = null, state = 'wait', timer = null;
function t(k) { return (TX[ar ? 'ar' : 'en'])[k]; }
function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function inApp() { return /FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|Twitter/i.test(navigator.userAgent); }
if (standalone()) { location.replace('/'); return; }
function draw() {
  document.documentElement.lang = ar ? 'ar' : 'en'; document.documentElement.dir = ar ? 'rtl' : 'ltr';
  var body = '';
  if (state === 'done') body = '<h2>' + t('done') + '</h2><p>' + t('doneSub') + '</p><a href="/"><button class="big">' + t('open') + '</button></a>';
  else if (inApp()) body = '<h2>' + t('title') + '</h2><div class="off">' + t('inapp') + '</div>';
  else if (isIOS()) body = '<h2>' + t('iosT') + '</h2><ol class="steps"><li>' + t('ios1') + '</li><li>' + t('ios2') + '</li><li>' + t('ios3') + '</li></ol>';
  else if (deferred) body = '<h2>' + t('title') + '</h2><p>' + t('sub') + '</p><button class="big" data-act="install">⬇ ' + t('install') + '</button>';
  else if (state === 'manual') body = '<h2>' + t('title') + '</h2><div class="steps">' + t('manual') + '</div>';
  else body = '<h2>' + t('title') + '</h2><p>' + t('sub') + '</p>';
  $('#w').innerHTML = '<img class="logo" src="/icons/app-192.png" alt=""><h1>' + name.replace(/[<>&]/g, '') + '</h1>' + body + '<a class="lk" href="/">' + t('cont') + '</a><button class="lang" data-act="lang">' + t('lang') + '</button>';
}
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; clearTimeout(timer); draw(); });
window.addEventListener('appinstalled', function () { state = 'done'; deferred = null; draw(); });
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act]'); if (!el) return; var a = el.getAttribute('data-act');
  if (a === 'lang') { ar = !ar; draw(); }
  if (a === 'install' && deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c.outcome === 'accepted') { state = 'done'; } deferred = null; draw(); }); }
});
draw();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('/sw.js').catch(function () {});
timer = setTimeout(function () { if (!deferred && !isIOS() && state === 'wait') { state = 'manual'; draw(); } }, 3000);
})();
