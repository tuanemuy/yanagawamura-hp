/* Service Worker：最初に開いたときに全ページ・データ・地図・写真・Leafletを保存する。
 * 中身を更新したら VERSION を上げること（古い保存は自動で消える）。
 * 画面は4つ：入口（./ 言語を選ぶ）と jp/ zh/ en/（ガイドマップ本体）。
 * www.yanagawa.one/guide（Next.js は末尾の「/」を外して転送する）でも動くよう、
 * 画面は転送されても中身だけを、末尾の「/」を除いた URL ごとに保存する。
 */
var VERSION = 'yg-v17';
var PAGES = ['./', 'jp/', 'zh/', 'en/'];
var PHOTOS = [];
for (var i = 1; i <= 56; i++) PHOTOS.push('img/shops/s' + (i < 10 ? '0' : '') + i + '.jpg');
var PRECACHE = [
  'css/app.css', 'js/app.js', 'js/select.js',
  'i18n/zh-TW.json', 'i18n/ja.json', 'i18n/ja-ui.json', 'i18n/en.json',
  'data/shops.json', 'data/positions.json',
  'manifest.json',
  'img/map-portrait.svg', 'img/map-labels-portrait.json', 'img/map-thumb.jpg', 'img/hero.svg', 'img/icon-192.png', 'img/icon-512.png',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css',
  'vendor/leaflet/images/marker-icon.png', 'vendor/leaflet/images/marker-shadow.png', 'vendor/leaflet/images/layers.png'
].concat(PHOTOS);
// 画面の保存先：末尾の「/」を除いた URL ＋ ?__shell（/guide/jp/ と /guide/jp を同じものとして扱う）
function shellKey(u) {
  var url = new URL(u, self.location);
  var p = url.pathname.replace(/\/(index\.html)?$/, '') || '/';
  return url.origin + p + '?__shell';
}
// データと翻訳はネット優先（更新を早く反映）、それ以外は保存優先
var NETWORK_FIRST = /\/(data|i18n)\/[^/]+\.json$/;

// 転送（リダイレクト）を経た応答は画面の表示に使えないので、中身を詰め直して保存する
function putShell(cache, key, res) {
  return res.blob().then(function (b) {
    return cache.put(key, new Response(b, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all([
      c.addAll(PRECACHE.map(function (u) { return new Request(u, { cache: 'reload' }); })),
      Promise.all(PAGES.map(function (p) {
        return fetch(new Request(p, { cache: 'reload' })).then(function (res) { if (res.ok) return putShell(c, shellKey(p), res); });
      }))
    ]);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Googleマップ・Klookなど外部は触らない

  // 画面：ネット優先。つながらないときは保存した画面を出す
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(VERSION).then(function (c) { return putShell(c, shellKey(req.url), copy); }); }
      return res;
    }).catch(function () {
      return caches.match(shellKey(req.url)).then(function (hit) { return hit || caches.match(shellKey('./')); });
    }));
    return;
  }
  if (NETWORK_FIRST.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
