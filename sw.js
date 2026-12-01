/* Service worker de LabMecànic: funcionament sense connexió.
 * Estratègia: precache de tots els fitxers en instal·lar; «stale-while-revalidate»
 * per a les peticions del mateix origen. Una versió nova (VERSION) esborra les cachés antigues.
 * La llista es regenera amb: node tools/build-sw.mjs
 */
const VERSION = '64715c2b6e';
const CACHE = `labmecanic-${VERSION}`;
const ASSETS = [
  "./",
  "./css/styles.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./index.html",
  "./js/app.js",
  "./js/data/activities.js",
  "./js/data/demos.js",
  "./js/data/formulas.js",
  "./js/physics/incline.js",
  "./js/physics/lever.js",
  "./js/physics/pulley.js",
  "./js/physics/units.js",
  "./js/scenes/incline-scene.js",
  "./js/scenes/lever-scene.js",
  "./js/scenes/pulley-scene.js",
  "./js/state.js",
  "./js/ui/controls.js",
  "./js/ui/dom.js",
  "./js/ui/draw.js",
  "./js/views/activities.js",
  "./js/views/common.js",
  "./js/views/demos.js",
  "./js/views/formulari.js",
  "./js/views/home.js",
  "./js/views/incline.js",
  "./js/views/lever.js",
  "./js/views/pages.js",
  "./js/views/pulley.js",
  "./manifest.webmanifest"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('labmecanic-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => cached || cache.match('./index.html'));
      return cached || network;
    }),
  );
});
