const CACHE_NAME = "gonexa-shell-v18";

const APP_SHELL = [
  "./",
  "./index.html",
  "./about.html",
  "./author.html",
  "./contact.html",
  "./digital-services.html",
  "./services.html",
  "./privacy.html",
  "./terms.html",
  "./interview-preparation.html",
  "./exams.html",
  "./study-practice.html",
  "./previous-papers.html",
  "./navodaya.html",
  "./manifest.webmanifest",
  "./jobs.json",
  "./news.json",
  "./assets/js/tools.js",
  "./assets/js/jobs.js",
  "./assets/news.js",
  "./assets/professional-mobile.css",
  "./assets/interviewsaathi-logo.svg",
  "./assets/app-icon.svg"
];

// Install the current app shell, then activate it immediately.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Remove older GoNexa caches after the new shell is ready.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key.startsWith("gonexa-shell-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// HTML navigations use network-first; static assets use cache-first.
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () =>
          (await caches.match(request)) || (await caches.match("./index.html"))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
