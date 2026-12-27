/*
 * HalalCheck AI offline application shell.
 * Only public static files and the SPA document are cached. Authentication,
 * profiles, scans, rewards, billing and all API responses are never cached.
 */
const CACHE_PREFIX = "halalcheck-shell-";
const CACHE_NAME = CACHE_PREFIX + "v1";
const CORE_FILES = [
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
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
    pathname.startsWith("/graphql")
  );
}

function isStaticAsset(pathname) {
  return /\.(?:js|mjs|css|png|jpe?g|webp|svg|ico|woff2?|ttf|otf|json)$/i.test(pathname);
}

async function cacheResponse(cache, url) {
  try {
    const response = await fetch(url, { cache: "reload" });
    if (response.ok && response.type !== "opaque") {
      await cache.put(url, response.clone());
      return response;
    }
  } catch {
    // A single unavailable icon or optional asset must not prevent SW install.
  }
  return null;
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Cache the application document, then discover Vite's versioned JS/CSS bundles.
    const documentResponse = await cacheResponse(cache, "/");
    if (documentResponse) {
      const html = await documentResponse.clone().text();
      const assetUrls = new Set();
      const matches = html.matchAll(/(?:src|href)=["']([^"']+)["']/g);

      for (const match of matches) {
        try {
          const url = new URL(match[1], self.location.origin);
          if (
            isSameOrigin(url) &&
            !isPrivateOrApiPath(url.pathname) &&
            /\.(?:js|mjs|css)$/i.test(url.pathname)
          ) {
            assetUrls.add(url.pathname + url.search);
          }
        } catch {
          // Ignore malformed/non-URL attributes.
        }
      }

      // Vite can emit modulepreload links for dependencies; cache those too.
      await Promise.all([...assetUrls].map((url) => cacheResponse(cache, url)));
    }

    await Promise.all(CORE_FILES.map((url) => cacheResponse(cache, url)));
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

  // Every page route loads the cached SPA document when the network is unavailable.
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
          new Response("HalalCheck AI is not available offline yet. Open it once while connected to the internet.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }
    })());
    return;
  }

  // Cache immutable Vite bundles and public static assets. Never cache API responses.
  if (isStaticAsset(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) {
        // Refresh in the background while returning the last known-good asset.
        event.waitUntil(
          fetch(request)
            .then((response) => {
              if (response.ok && response.type !== "opaque") return cache.put(request, response);
            })
            .catch(() => undefined),
        );
        return cached;
      }

      try {
        const response = await fetch(request);
        if (response.ok && response.type !== "opaque") await cache.put(request, response.clone());
        return response;
      } catch {
        return new Response("", { status: 503, statusText: "Offline asset unavailable" });
      }
    })());
  }
});
