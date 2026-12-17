// Réseau d'abord (contenus à jour), copie locale si la connexion manque ou tarde plus de 3 secondes.
importScripts('version.js'); // le numéro de version se change dans version.js
const CACHE = 'mon-coeur-' + self.VERSION;
const BASE = ['./', 'style.css', 'version.js', 'app.js', 'icones.js', 'animations.js', 'qrcode.js', 'jsqr.js', 'manifest.webmanifest', 'medias/coeur.svg', 'medias/icone-180.png', 'medias/icone-192.png', 'medias/icone-512.png',
  ...['reglages.json', 'annuaire.json', 'visite.json', 'images.json', 'aspects.json', 'pre.md', 'post.md', 'lvad.md', 'examens.md', 'medicaments.md', 'aide.md'].map(f => 'contenu/' + f)];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })));
  const lire = async f => (await c.match(`contenu/${f}.json`)).json(), [r, v, p, m] = await Promise.all(['reglages', 'visite', 'images', 'aspects'].map(lire));
  const chemins = [...v.etapes, ...Object.values(r.visitesProches)].flatMap(x => x.chemin).filter(x => x.photo).map(x => 'medias/itineraires/' + encodeURIComponent(x.photo));
  const images = new Set([...chemins, ...Object.values(p).flatMap(a => a.images || []).filter(x => x.f).map(x => 'medias/photos/' + x.f), ...Object.values(m).flat().flatMap(x => [x.photo, x.comprime]).filter(Boolean).map(f => 'medias/medicaments/' + encodeURIComponent(f))]);
  await Promise.allSettled([...images].map(u => c.add(u)));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mon-coeur-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), copie = await c.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!copie) return reseau;
    reseau.catch(() => {});
    return Promise.race([reseau.then(r => r.ok ? r : copie).catch(() => copie), new Promise(r => setTimeout(r, 3000, copie))]);
  })());
});
