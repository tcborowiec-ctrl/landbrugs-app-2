// Gemmer siden på telefonen, så appen kan åbnes uden internet.
// Med internet hentes altid det nyeste. Først når nettet mangler eller er meget langsomt, bruges det gemte.
// Filerne findes i index.html, så her er ingen liste at holde ved lige.
const FORNAVN = 'landbrugsapp2-';
const LAGER = FORNAVN + '1';
const VENT = 5000; // millisekunder, før vi bruger det gemte

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const lager = await caches.open(LAGER);
    const side = await fetch('./', { cache: 'no-cache' });
    if (!side.ok) throw new Error('Siden kunne ikke hentes');
    const html = await side.clone().text();
    await lager.put(new URL('./', self.location).href, side);
    const filer = [...html.matchAll(/<(?:script|img|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => new URL(m[1], self.location).href);
    await Promise.all([...new Set(filer)].map(async (url) => {
      const svar = await fetch(url, { cache: 'no-cache' });
      if (!svar.ok) throw new Error('Mangler ' + url);
      await lager.put(url, svar);
    }));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Andre sider på samme adresse kan have deres egne lagre. Slet kun vores.
    const navne = await caches.keys();
    await Promise.all(navne.filter((n) => n.startsWith(FORNAVN) && n !== LAGER).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const egen = url.origin === self.location.origin;
  if (!egen && url.hostname !== 'cdn.jsdelivr.net') return;
  url.search = '';
  url.hash = '';
  if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0, -10);

  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    const gemt = await lager.match(url.href);
    if (gemt && !egen) return gemt; // Chart.js har fast version og ændrer sig ikke

    const nyt = fetch(egen ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then(async (svar) => {
      if (svar.ok && !svar.redirected) await lager.put(url.href, svar.clone());
      return svar;
    });
    if (!gemt) return nyt;
    e.waitUntil(nyt.catch(() => {}));
    const forLangsomt = new Promise((faerdig) => { setTimeout(() => faerdig(gemt), VENT); });
    return Promise.race([nyt.then((svar) => (svar.ok ? svar : gemt), () => gemt), forLangsomt]);
  })());
});
