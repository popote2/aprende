// Service worker: "red primero, caché de respaldo".
// - Con conexión: siempre descarga la versión más reciente y actualiza la caché.
// - Sin conexión: sirve la copia guardada (la app funciona offline).
// Cambia CACHE si modificas la lista de archivos.
importScripts('palabras.js', 'premios.js', 'ingles.js', 'dinero.js');   // palabras para leer y pegatinas

var CACHE = 'sumas-v107';
// Grabaciones opcionales: se guardan si existen; si faltan no pasa nada
var OPTIONAL = ['muy-bien', 'uy', 'quedan', 'son', 'premio', 'premio-oro', 'album-completo', 'album-nuevo', 'cucaracha', 'ennum', 'spell', 'readpic', 'memory', 'fish', 'sino', 'sorpresa-zapatero', 'sorpresa-palometa', 'elves', 'elfcol', 'lcount', 'no-entiendo', 'paint', 'place', 'pn-faltan', 'pn-sobran', 'elige-color', 'elige-personaje', 'reyes', 'quiero', 'arbol', 'arbol-lleno', 'donde', 'tcarta', 'w-munyeca', 'q-o', 'q-tren', 'q-pia', 'q-puz', 'q-piz', 'q-nye', 'q-nes', 'ct-oso', 'ct-moto', 'ct-tren', 'ct-dado', 'ct-piano', 'ct-puzle', 'ct-lapiz', 'ct-pelota', 'ct-cometa', 'ct-munyeca', 'ct-patines', 'ct-patinete', 'dn-arbol-encima', 'dn-arbol-debajo', 'dn-arbol-lado', 'dn-chimenea-encima', 'dn-chimenea-dentro', 'dn-caja-dentro', 'dn-caja-lado', 'dn-mesa-encima', 'dn-mesa-debajo', 'dn-sofa-encima', 'ar-estrella-1', 'mas', 'elf-faltan', 'elf-sobran', 'jojojo', 'sorpresa-elfo', 'sorpresa-noel', 'colores',
  'w-rojo', 'w-azul', 'w-verde', 'w-amarillo', 'w-rosa', 'w-naranja', 'w-morado', 'w-marron', 'w-negro', 'w-blanco', 'w-gris'];
['elfo', 'sirena', 'unicornio'].forEach(function (k) {
  ['rojo', 'azul', 'verde', 'amarillo', 'rosa', 'morado'].forEach(function (c) { OPTIONAL.push('lc-' + k + '-' + c, 'pc-' + k + '-' + c); });
});
['oso', 'pelota', 'coche', 'tren', 'muneca', 'tambor', 'cometa', 'barco', 'libro', 'guitarra', 'patinete', 'robot',
 'globo-rojo', 'globo-azul', 'globo-verde', 'globo-amarillo', 'globo-rosa', 'globo-morado'].forEach(function (k) {
  for (var q = 1; q <= 3; q++) OPTIONAL.push('rg-' + k + '-' + q);
});
['bola-rojo', 'bola-azul', 'bola-amarillo', 'bola-rosa', 'bola-morado', 'campana', 'lazo', 'vela', 'regalo'].forEach(function (k) {
  for (var q = 1; q <= 3; q++) OPTIONAL.push('ar-' + k + '-' + q);
});
OPTIONAL.push('spellani', 'w-sapo', 'w-canario', 'w-puma', 'w-camaleon', 'w-medusa', 'q-on', 'q-pan', 'q-gre', 'q-pul', 'q-del', 'q-fin', 'q-e', 'q-fan', 'q-tor', 'q-rio', 'q-fla', 'q-men', 'q-col', 'q-tria');
var FOTOS = ["./fotos/gato.jpg", "./fotos/pato.jpg", "./fotos/oso.jpg", "./fotos/leon.jpg", "./fotos/mono.jpg", "./fotos/foca.jpg", "./fotos/panda.jpg", "./fotos/tigre.jpg", "./fotos/pulpo.jpg", "./fotos/toro.jpg", "./fotos/loro.jpg", "./fotos/conejo.jpg", "./fotos/delfin.jpg", "./fotos/elefante.jpg", "./fotos/tortuga.jpg", "./fotos/sapo.jpg", "./fotos/paloma.jpg", "./fotos/canario.jpg", "./fotos/flamenco.jpg", "./fotos/puma.jpg", "./fotos/caracol.jpg", "./fotos/mariposa.jpg", "./fotos/nutria.jpg", "./fotos/camaleon.jpg", "./fotos/medusa.jpg"];
for (var n = 0; n <= 10; n++) OPTIONAL.push('era-' + n, 'si-a-' + n, 'quito-' + n, 'pongo-' + n);
self.PALABRAS.forEach(function (p) {
  var sils = p[0].split('-');
  OPTIONAL.push(self.palabraClip(p[0]));
  sils.forEach(function (s, i) { OPTIONAL.push(self.silabaClip(sils, i)); });
});
(self.MAS_PALABRAS || []).forEach(function (p) { OPTIONAL.push(self.palabraClip(p[0])); });
(self.NUMEROS_PALABRAS || []).forEach(function (p) { OPTIONAL.push(self.palabraClip(p[0])); });
(self.PALABRAS_LARGAS || []).forEach(function (p) { OPTIONAL.push(self.palabraClip(p[0])); });
(self.ALBUMES || []).forEach(function (a) {
  a[2].forEach(function (st) { OPTIONAL.push(self.premioClip(st[1])); });
});
OPTIONAL.push('ingles');
(self.INGLES || []).forEach(function (t) {
  t[2].forEach(function (w) { OPTIONAL.push(self.inglesClip(w[0]), self.esClip(w[1])); });
});
OPTIONAL.push('cuerpo');
(self.CUERPO || []).forEach(function (p) { OPTIONAL.push('bt-' + p[0], 'bn-' + p[0], 'be-' + p[0]); });
OPTIONAL = OPTIONAL.concat(Object.keys(self.dineroTextos ? self.dineroTextos() : {}), Object.keys(self.bichosTextos ? self.bichosTextos() : {}));
(self.MAS_NUMEROS || []).forEach(function (w) { OPTIONAL.push(self.inglesClip(w[0]), self.esClip(w[1])); });
OPTIONAL.push('como-en');
OPTIONAL.push('y');
self.SILABAS.forEach(function (x) {
  OPTIONAL.push(self.silabaClip([x[0]], 0));
  if (x[0].charAt(0) !== 'H') OPTIONAL.push('q-' + self.clipNorm(x[0]));   // juego: solo la sílaba
  x[1].forEach(function (ex) { OPTIONAL.push(self.palabraClip(ex[0])); });
  self.letrasDe(x[0]).forEach(function (l) { OPTIONAL.push(self.letraClip(l)); });
});
OPTIONAL = OPTIONAL.filter(function (v, i, a) { return a.indexOf(v) === i; });
OPTIONAL = OPTIONAL.map(function (name) { return './audio/' + name + '.mp3'; });
(self.ALBUMES || []).forEach(function (a) {   // dibujos propios de las pegatinas
  a[2].forEach(function (st) { if (/\.svg$/.test(st[0])) OPTIONAL.push('./' + st[0]); });
});
OPTIONAL = OPTIONAL.concat(FOTOS);   // fotos de «Atrapa el animal»
var ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './palabras.js',
  './premios.js',
  './ingles.js',
  './dinero.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) {
        // cache: 'reload' evita guardar copias antiguas de la caché HTTP del navegador
        return cache.addAll(ASSETS.map(function (url) {
          return new Request(url, { cache: 'reload' });
        })).then(function () {
          return Promise.all(OPTIONAL.map(function (url) {
            return fetch(url, { cache: 'reload' })
              .then(function (res) { if (res.ok) return cache.put(url, res); })
              .catch(function () {});
          }));
        });
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      })
      .catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
      })
  );
});
