// Cache only this explicit list of static files. No application response is stored.
const name = "filing-desk-static-v1";
const assets = [
  "/offline.html",
  "/desk-192.png",
  "/desk-512.png",
  "/desk-mask.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      for (const path of assets) {
        const res = await fetch(path, {
          credentials: "omit",
          redirect: "error",
          cache: "reload",
        });
        if (
          !res.ok ||
          !res.headers
            .get("content-type")
            ?.startsWith(path.endsWith(".png") ? "image/png" : "text/html")
        )
          throw Error("Offline assets unavailable");
        await cache.put(path, res);
      }
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("filing-desk-static-") && key !== name)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (!url.search && assets.includes(url.pathname)) {
    event.respondWith(
      caches
        .open(name)
        .then((cache) => cache.match(req))
        .then((hit) => hit || fetch(req)),
    );
    return;
  }
  if (
    req.mode !== "navigate" ||
    /^\/(api|admin|auth|account|profile|watchlist|download)(\/|$)/.test(
      url.pathname,
    )
  )
    return;
  event.respondWith(
    fetch(req).catch(
      async () =>
        (await (await caches.open(name)).match("/offline.html")) ||
        Response.error(),
    ),
  );
});
