// オフラインでも開けるようにするための Service Worker。
// アプリ本体（index.html）はネット優先：つながっていれば最新版、圏外なら保存しておいた版を表示。
// アイコンやフォントはキャッシュ優先：一度読み込んだら保存しておいた版を使う。
// 保存の仕組みそのものを変えたときだけ CACHE の番号を上げる（index.html の更新だけなら不要）。
const CACHE = "hoshi-v2";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // アプリが「新しい版が出ていないか」を確かめる通信は、保存した版を使わずそのまま通す
  if (req.cache === "no-store") return;
  const put = res => {
    if (res.ok || res.type === "opaque") {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  };
  if (req.mode === "navigate") {
    // cache:"no-cache" … ブラウザの一時保存ではなく、必ずサーバーに最新かどうか確認する
    e.respondWith(fetch(req.url, { cache: "no-cache", redirect: "manual" }).then(put).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(put)));
});
