// 빌드에 포함된 공개 파일만 저장한다. 계정 응답과 공유 주소는 캐시 키에도 넣지 않는다.
const prefix = "dorang-pages-";
const version = prefix + "e5c2b665fe0bc213c022";
const root = self.registration.scope;
const assets = Object.entries({"icon-180.png":"sha256-s1j8Gjt+N1BRkDCMRjSYcAFgUCpN1+T7G51V5yixaa8=","icon-512.png":"sha256-BmMx6pyMWlIv+qvdGNFnViI9P61FJu81QtOJu4mdExE=","index.html":"sha256-TsNrwfG6+sNVBw9e2OYZMTzG0XpzJmWyPbeFHrpKejs=","manifest.webmanifest":"sha256-on2b3+oG+/NaJ7SChXO0dg+KoQHepPi65/uuVwyLYEM=","privacy.html":"sha256-1rghCrT5FFr5GL3tIfCLTICSgdH7kENOH6AZnWkFVmg="});
const files = assets.map(([path]) => new URL(path, root).href);
function assetRequest(url) {
  return new Request(url, {
    cache: "reload",
    mode: "same-origin",
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    integrity: assets[files.indexOf(url)][1],
  });
}
// 게시 도중 파일 버전이 섞이면 이전 앱을 그대로 사용한다.
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(files.map(assetRequest)))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(root)) return;
  const url = new URL(request.url);
  url.search = "";
  if (url.href === root) url.pathname += "index.html";
  if (!files.includes(url.href)) return;
  event.respondWith(
    (async () => {
      const cached = await (await caches.open(version)).match(url.href);
      if (cached) return cached;
      return fetch(assetRequest(url.href));
    })(),
  );
});
