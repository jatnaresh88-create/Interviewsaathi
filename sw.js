const CACHE_NAME = "adda225-shell-v37";

const APP_SHELL = [
  "./", "./index.html", "./about.html", "./author.html", "./contact.html",
  "./digital-services.html", "./services.html", "./privacy.html", "./terms.html",
  "./interview-preparation.html", "./exams.html", "./study-practice.html",
  "./previous-papers.html", "./navodaya.html", "./manifest.webmanifest",
  "./jobs.json", "./news.json", "./assets/js/tools.js", "./assets/js/jobs.js",
  "./assets/news.js", "./assets/professional-mobile.css",
  "./assets/adda225-logo.svg", "./assets/interviewsaathi-logo.svg", "./assets/app-icon.svg",
  "./assets/adda225-students.webp",
  "./assets/app-icon.svg",
  "./assets/css/adda225-homepage-hd.css"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("adda225-shell-") && key !== CACHE_NAME).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

// Fetch fresh same-origin content first; use the cache as an offline fallback.
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(request, { cache: "no-cache" }).then(response => {
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
    return Response.error();
  }));
});
