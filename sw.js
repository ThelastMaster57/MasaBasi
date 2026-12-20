const SURUM = 'masabasi-v1';
const TEMEL = '/MasaBasi/';
const BASLANGIC = [
  TEMEL,
  TEMEL + 'manifest.json',
  TEMEL + 'icons/icon-192.png',
  TEMEL + 'icons/icon-512.png',
];

self.addEventListener('install', (olay) => {
  olay.waitUntil(
    (async () => {
      const onbellek = await caches.open(SURUM);
      await Promise.all(BASLANGIC.map((url) => onbellek.add(url).catch(() => {})));
      try {
        const yanit = await fetch(TEMEL, { cache: 'no-cache' });
        const html = await yanit.text();
        const bulunan = new Set();
        const re = /(?:src|href)="(\/MasaBasi\/[^"#?]+)"/g;
        let m;
        while ((m = re.exec(html)) !== null) bulunan.add(m[1]);
        await Promise.all(Array.from(bulunan).map((url) => onbellek.add(url).catch(() => {})));
      } catch (e) {}
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (olay) => {
  olay.waitUntil(
    (async () => {
      const anahtarlar = await caches.keys();
      await Promise.all(anahtarlar.filter((a) => a !== SURUM).map((a) => caches.delete(a)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (olay) => {
  const istek = olay.request;
  if (istek.method !== 'GET') return;
  const adres = new URL(istek.url);
  if (adres.origin !== self.location.origin) return;
  if (!adres.pathname.startsWith(TEMEL)) return;

  if (istek.mode === 'navigate') {
    olay.respondWith(
      (async () => {
        try {
          const yanit = await fetch(istek);
          if (yanit && yanit.ok) {
            const kopya = yanit.clone();
            caches.open(SURUM).then((o) => o.put(istek, kopya));
          }
          return yanit;
        } catch (e) {
          const eslesen = await caches.match(istek);
          return eslesen || (await caches.match(TEMEL)) || Response.error();
        }
      })()
    );
    return;
  }

  olay.respondWith(
    (async () => {
      const eslesen = await caches.match(istek);
      if (eslesen) return eslesen;
      try {
        const yanit = await fetch(istek);
        if (yanit && yanit.ok) {
          const kopya = yanit.clone();
          caches.open(SURUM).then((o) => o.put(istek, kopya));
        }
        return yanit;
      } catch (e) {
        return Response.error();
      }
    })()
  );
});