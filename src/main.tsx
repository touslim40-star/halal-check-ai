import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Register the offline app-shell cache in production. Service workers require HTTPS
// (or localhost) and become active after the browser installs the updated worker.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void (async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (navigator.onLine) {
          await registration.update().catch(() => undefined);
        }
      } catch (error) {
        console.warn("[HalalCheck] Offline support could not be enabled:", error);
      }
    })();
  });
}

