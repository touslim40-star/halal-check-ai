/*
 * HalalCheck AI — installable offline app shell.
 * Caches only same-origin public application files. Never caches account,
 * billing, scan, reward, user, storage or API responses.
 */
const CACHE_PREFIX = "halalcheck-app-";
const CACHE_NAME = CACHE_PREFIX + "v3";
const CORE_FILES = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/og-image.jpg",
  "/placeholder.svg",
];

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

function isPrivateOrApiPath(pathname) {
  return (
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/rest/") ||
    pathname.startsWith("/functions/") ||
    pathname.startsWith("/storage/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/graphql") ||
    pathname.startsWith("/webhooks/")
  );
}

function isStaticAsset(pathname) {
  return /\\.(?:m?js|css|png|jpe?g|webp|avif|svg|ico|woff2?|ttf|otf|json)$/i.test(pathname);
}

async function cacheUrl(cache, url) {
  try {
    const response = await fetch(url, { cache: "reload" });
    if (response.ok && response.type !== "opaque") {
      await cache.put(url, response.clone());
      return true;
    }
  } catch {
    // Optional files may be unavailable; they must not block app installation.
  }
  return false;
}

async function readPrecacheManifest() {
  try {
    const response = await fetch("/precache-manifest.json", { cache: "no-store" });
    if (!response.ok) return [];
    const files = await response.json();
    if (!Array.isArray(files)) return [];
    return files.filter((path) => {
      if (typeof path !== "string") return false;
      try {
        const url = new URL(path, self.location.origin);
        return isSameOrigin(url) && !isPrivateOrApiPath(url.pathname) && isStaticAsset(url.pathname);
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Store the SPA document first, so every client-side route has an offline fallback.
    const shell = (await cacheUrl(cache, "/")) || (await cacheUrl(cache, "/index.html"));
    if (!shell) {
      throw new Error("HalalCheck app shell could not be cached. Open the app online and retry.");
    }

    const precacheFiles = await readPrecacheManifest();
    // Cache all Vite chunks, including lazy-loaded routes, without failing the
    // complete install because an optional image/font is missing.
    await Promise.all(precacheFiles.map((url) => cacheUrl(cache, url)));
    await Promise.all(CORE_FILES.slice(2).map((url) => cacheUrl(cache, url)));

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map((name) => caches.delete(name)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!isSameOrigin(url) || isPrivateOrApiPath(url.pathname)) return;

  // Network-first navigation: users see the latest page online and the cached
  // app shell when offline. React Router can then render any precached route.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/", response.clone());
          await cache.put("/index.html", response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (
          await cache.match("/index.html") ||
          await cache.match("/") ||
          new Response("افتح HalalCheck AI مرة واحدة مع الإنترنت لتجهيز وضع عدم الاتصال.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }
    })());
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response.ok && response.type !== "opaque") {
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return new Response("", { status: 503, statusText: "Offline asset unavailable" });
      }
    })());
  }
});
