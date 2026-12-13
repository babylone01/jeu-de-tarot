/* Compteur de points : garde la page en mémoire pour qu'elle s'ouvre même sans réseau. Portée limitée à cette page. */
var CACHE = 'compteur-v1';
var PAGE = '/calculateur-points-jeu-de-tarot.html';
var FICHIERS = [PAGE, '/favicon.png', '/apple-touch-icon.png', '/compteur.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (n) {
    return Promise.all(n.filter(function (k) { return k.indexOf('compteur-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Réseau d'abord (page toujours à jour), copie gardée en secours. */
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || FICHIERS.indexOf(u.pathname) < 0) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copie = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(u.pathname, copie); })); }
    return r;
  }).catch(function () { return caches.match(u.pathname); }));
});
