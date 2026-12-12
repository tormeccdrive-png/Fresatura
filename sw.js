/* Fresatura TORMECC - funzionamento offline.
   Cambia VERSIONE ogni volta che aggiorni i file, così i telefoni scaricano la nuova versione. */
const VERSIONE = 'fresatura-v6';
const FILE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fresatura-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const radice = new URL('./', self.registration.scope).pathname;
  // solo le pagine di Fresatura: qualsiasi altra pagina sotto questo indirizzo non viene toccata né salvata
  if (e.request.mode === 'navigate' && url.pathname !== radice && url.pathname !== radice + 'index.html') return;
  // pagina: prima la rete (per gli aggiornamenti), se manca la rete la copia salvata
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSIONE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // icone, font e resto: prima la copia salvata, poi la rete (e la salva)
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSIONE).then(x => x.put(e.request, c)); }
    return r;
  })));
});
