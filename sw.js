/* Thorab redesign service worker */
var CACHE = 'thorab-new-v2';
var ASSETS = [
  './',
  'index.html',
  'about.html',
  'products.html',
  'certificates.html',
  'clients.html',
  'awards.html',
  'contact.html',
  'manifest.json',
  'assets/css/home.css',
  'assets/css/pages.css',
  'assets/js/home.js',
  'assets/js/site.js',
  'assets/img/logo.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); });
    })
  );
});
