import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";



/** Emits a complete list of built JS/CSS chunks so lazy-loaded screens
 * are available after the first successful online install/update. */
function offlinePrecacheManifest(): Plugin {
  return {
    name: "halalcheck-offline-precache-manifest",
    apply: "build",
    generateBundle(_options, bundle) {
      const bundledAssets = Object.values(bundle)
        .filter((item) => {
          if (item.type !== "asset") return false;
          const fileName = item.fileName;
          // Keep install-time caching small. Large raster images and JavaScript
          // chunks are cached only after they are actually requested.
          if (/\.(?:css|svg|woff2?|ico)$/i.test(fileName)) return true;
          if (!/\.(?:png|jpe?g|webp|avif)$/i.test(fileName)) return false;
          const bytes = typeof item.source === "string"
            ? new TextEncoder().encode(item.source).byteLength
            : item.source.byteLength;
          return bytes <= 96 * 1024;
        })
        .map((item) => `/${item.fileName}`);
      const publicAssets = [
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
      const files = [...new Set([...bundledAssets, ...publicAssets])];
      this.emitFile({
        type: "asset",
        fileName: "precache-manifest.json",
        source: JSON.stringify(files, null, 2),
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), offlinePrecacheManifest(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
