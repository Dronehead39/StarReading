// オフラインでも開けるようにするための Service Worker。
// このサイトのファイル（index.html・css/・js/・integral/*.json・learn/*.json・アイコンなど）はネット優先：
//   つながっていれば最新版、圏外なら保存しておいた版を使う。
// フォント（fonts/*.woff2）もアプリに同梱して最初に保存する。外部のサーバーには通信しない。
// 保存の仕組みそのものを変えたときだけ CACHE の番号を上げる（ファイルの中身の更新だけなら不要）。
const CACHE = "hoshi-v8";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png",
  "./integral/planet_quadrant.json", "./integral/aspect_quadrant.json", "./integral/planet_stage.json", "./integral/course.json", "./learn/reads.json",
  "./lib/astronomy.browser.min.js", "./fonts/ZenMaruGothic-Medium.woff2", "./fonts/ZenMaruGothic-Bold.woff2", "./fonts/ZenMaruGothic-Black.woff2", "./fonts/OFL.txt",
  "./css/app.css", "./js/astro.js", "./js/data.js", "./js/common.js", "./js/integral.js", "./js/learn.js", "./js/chart.js", "./js/sky3d.js", "./js/fortune.js", "./js/lessons.js", "./js/main.js"];
// Three.js（lib/three.module.js・lib/three.core.js、約2MB）は、3D表示を初めて開いたときに保存する（起動を遅くしないため）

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
  if (new URL(req.url).origin === location.origin) {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(put).catch(() => caches.match(req)));
    return;
  }
  // 外部への通信はしない作りだが、万一あってもキャッシュには入れずにそのまま通す
  return;
});
