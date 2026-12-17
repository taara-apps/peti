/* Peti offline support.
   Keeps the pages and files you open, so Peti works without a connection.
   Pages come from the network first, so a new version shows at once when you are online.
   Other files come from the saved copy first, and are refreshed in the background. */
var VERSION = new URL(self.location.href).searchParams.get("v") || "1";
var CACHE = "peti-files";
var BASE = new URL("./", self.location.href).href;
var SHELL = ["index.html", "credits.html", "taara.html", "404.html", "assets/icon.svg",
  "assets/css/style.css?v=" + VERSION, "assets/js/registry.js?v=" + VERSION, "assets/js/core.js?v=" + VERSION,
  "assets/fonts/lexend-latin-wght-normal.woff2", "assets/fonts/lexend-latin-ext-wght-normal.woff2",
  "assets/fonts/inter-latin-wght-normal.woff2", "assets/fonts/inter-latin-ext-wght-normal.woff2",
  "assets/js/home.js?v=" + VERSION, "assets/brand/peti-lockup.svg", "assets/brand/peti-lockup-on-dark.svg"];

/* One key for each page: no query, and "folder/" is the same as "folder/index.html". */
function pageKey(url) {
  var u = new URL(url); u.search = ""; u.hash = "";
  if (u.pathname.slice(-1) === "/") u.pathname += "index.html";
  return u.href;
}

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (p) {
      var url = new URL(p, BASE).href;
      return fetch(url, { cache: "no-cache" }).then(function (r) { if (r.ok) return c.put(/\.html$/.test(p) ? pageKey(url) : url, r); }, function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

/* Removes copies of files from older versions. */
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("peti-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return caches.open(CACHE); }).then(function (c) {
    return c.keys().then(function (reqs) {
      return Promise.all(reqs.filter(function (r) { var v = new URL(r.url).searchParams.get("v"); return v && v !== VERSION; }).map(function (r) { return c.delete(r); }));
    });
  }).then(function () { return self.clients.claim(); }));
});

function offlinePage() {
  return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline · Peti</title>' +
    '<link rel="stylesheet" href="' + BASE + 'assets/css/style.css?v=' + VERSION + '"></head><body><main class="page"><div class="clamp"><div class="status-page">' +
    '<h2 class="title-1">You Are Offline</h2><p>This page is not saved on this device yet. Open it once while you are online, or choose Use Offline in the main menu to save every tool.</p>' +
    '<div class="button-row center"><a class="btn pill suggested" href="' + BASE + 'index.html">All Tools</a></div></div></div></main></body></html>',
    { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.href.indexOf(BASE) !== 0 || url.pathname.slice(-6) === "/sw.js") return;

  if (req.mode === "navigate") {
    var key = pageKey(url.href);
    e.respondWith(fetch(req).then(function (r) {
      if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
      return r;
    }, function () {
      return caches.match(key).then(function (hit) { return hit || offlinePage(); });
    }));
    return;
  }

  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r.status === 200 && r.type === "basic") c.put(req, r.clone()); return r; });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      /* A page saved by an older version may ask for an older file. The newest copy is close enough. */
      return net.catch(function () { return c.match(req, { ignoreSearch: true }).then(function (old) { return old || Promise.reject(new Error("offline")); }); });
    });
  }));
});
