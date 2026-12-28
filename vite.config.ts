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
        .map((item) => item.fileName)
        // Do not download every lazy JavaScript route during service-worker install.
        // JS chunks are cached on first use by sw.js; this keeps first visit fast.
        .filter((fileName) => /\.(?:css|svg|png|jpe?g|webp|avif|woff2?|ttf|ico)$/i.test(fileName))
        .map((fileName) => `/${fileName}`);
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
