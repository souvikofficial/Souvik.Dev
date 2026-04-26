// sw.js - Service Worker for Enhanced Portfolio
<<<<<<< HEAD
const CACHE_NAME = "portfolio-v1.0.1";
=======
const CACHE_NAME = "portfolio-v1.0.0";
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
const urlsToCache = [
  "/",
  "/index.html",
  "/style.css",
  "/script.js",
  // Add your assets
<<<<<<< HEAD
  "/assets/myphoto.jpg",
  "/assets/Souvik_Resume.pdf",
=======
  "/assets/images/hero-bg.jpg",
>>>>>>> 353d1567a89467567d9d4b302591fa0fcde19f85
  "/assets/music/portfolio-song.mp3",
  // Add critical external resources if needed
];

// Install event - cache resources
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("Opened cache");
        return cache.addAll(
          urlsToCache.filter((url) => {
            // Only cache local resources, skip external URLs
            return !url.startsWith("http");
          })
        );
      })
      .catch((error) => {
        console.log("Cache addAll failed:", error);
      })
  );
});

// Fetch event - serve from cache
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Return cached version or fetch from network
      if (response) {
        return response;
      }
      return fetch(event.request);
    })
  );
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("Deleting old cache:", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
