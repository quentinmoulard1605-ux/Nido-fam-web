// Ouvre Nido Fam sans réseau. En ligne, la page vient toujours du réseau : la dernière version s'affiche dès sa publication.
const CACHE = "nido-9d21cf2dc93f", FILES = ["assets/index-Ctw5TTdi.js","assets/index-NsCObdo8.css","assets/nunito-latin-400-normal-r8SDr6Up.woff2","assets/nunito-latin-700-normal-Dort48En.woff2","assets/nunito-latin-800-normal-Dz8SOQK_.woff2","assets/qr-NRwQhQY5.js","assets/web-B248Bexn.js","assets/web-D3uwzna9.js","assets/web-IbApi4cA.js","assets/web-LsFn9XII.js","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("nido-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
const saved = (r) => caches.open(CACHE).then((c) => c.match(r, { ignoreSearch: true, ignoreVary: true }));
async function page(request) {
  const home = new URL("index.html", self.registration.scope).href;
  let timer;
  try {
    const slow = new Promise((_, no) => { timer = setTimeout(() => no(new Error("lent")), 4000); });
    const r = await Promise.race([fetch(request), slow]);
    if (r.status < 500) return r;
    throw new Error("HTTP " + r.status);
  } catch (err) { return (await saved(home)) || fetch(request); } finally { clearTimeout(timer); }
}
self.addEventListener("fetch", (e) => {
  const r = e.request;
  // Google et Firebase ne passent jamais par ici.
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(r.mode === "navigate" ? page(r) : saved(r).then((c) => c || fetch(r)));
});
