import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * LivingBackground — a lightweight, GPU-friendly per-route background system.
 * Uses pure CSS gradients + transforms (no canvas / no JS loops) so it stays
 * smooth on low-end devices and preserves battery.
 *
 * Auto-adapts to: light/dark mode + time of day (morning / day / night)
 * + Ramadan month (Hijri approximation).
 */

type Scene =
  | "home"
  | "scanner"
  | "ai"
  | "premium"
  | "rewards"
  | "settings"
  | "profile"
  | "islamic"
  | "search"
  | "basket"
  | "learning"
  | "community"
  | "content"
  | "default";

function sceneFromPath(pathname: string): Scene {
  const p = decodeURIComponent(pathname);
  if (p === "/" || p.includes("افحص") || p.includes("فحص")) return "scanner";
  if (p.includes("المرافق-الذكي") || p.includes("محمد-ai") || p.includes("مساعد-ذكي") || p.includes("chat")) return "ai";
  if (p.includes("سلة-الحلال") || p.includes("basket")) return "basket";
  if (p.includes("الاشتراك") || p.includes("pricing")) return "premium";
  if (p.includes("المكافآت") || p.includes("عجلة") || p.includes("التحديات") || p.includes("النقاط")) return "rewards";
  if (p.includes("خدمات-إسلامية") || p.includes("مواقيت") || p.includes("القبلة") || p.includes("أذكار")) return "islamic";
  if (p.includes("search") || p.includes("بحث") || p.includes("recherche")) return "search";
  if (p.includes("education") || p.includes("تعليم") || p.includes("دليل") || p.includes("ingredient")) return "learning";
  if (p.includes("community") || p.includes("مجتمع")) return "community";
  if (p.includes("blog") || p.includes("مقال") || p.includes("contact") || p.includes("about") || p.includes("faq") || p.includes("privacy") || p.includes("terms")) return "content";
  if (p.includes("account") || p.includes("حساب") || p.includes("profile") || p.includes("المزيد") || p.includes("لوحة")) return "profile";
  return "home";
}

type TimeMood = "morning" | "day" | "night" | "ramadan";

function useMood(): TimeMood {
  const [mood, setMood] = useState<TimeMood>("day");
  useEffect(() => {
    const compute = () => {
      // Rough Hijri month via Intl (Ramadan == month 9)
      try {
        const parts = new Intl.DateTimeFormat("en-u-ca-islamic", { month: "numeric" }).formatToParts(new Date());
        const m = Number(parts.find((p) => p.type === "month")?.value);
        if (m === 9) return setMood("ramadan");
      } catch {}
      const h = new Date().getHours();
      if (h >= 5 && h < 11) setMood("morning");
      else if (h >= 20 || h < 5) setMood("night");
      else setMood("day");
    };
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, []);
  return mood;
}

const LivingBackground = () => {
  const { pathname } = useLocation();
  const scene = useMemo(() => sceneFromPath(pathname), [pathname]);
  const mood = useMood();

  // Skip on onboarding (it has its own splash)
  if (pathname.startsWith("/onboarding")) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      data-scene={scene}
      data-mood={mood}
    >
      {/* Base tint layer — reacts to mood */}
      <div className="absolute inset-0 lb-base" />
      {/* A restrained atmospheric layer shared by every route. */}
      <div aria-hidden="true" className="lb-atmosphere">
        <div className="lb-atmosphere-mesh" />
        <div className="lb-atmosphere-glow lb-atmosphere-glow-one" />
        <div className="lb-atmosphere-glow lb-atmosphere-glow-two" />
        <div className="lb-atmosphere-specks" />
        <div className="lb-atmosphere-arc lb-atmosphere-arc-one" />
        <div className="lb-atmosphere-arc lb-atmosphere-arc-two" />
      </div>

      {/* Shared holographic depth rings sit behind every app route. */}
      <div className="hc-depth-rings" data-depth-scene={scene}>
        <span className="hc-depth-ring hc-depth-ring-one" />
        <span className="hc-depth-ring hc-depth-ring-two" />
      </div>

      {/* Scene-specific layers */}
      {scene === "scanner" && (
        <>
          <div className="lb-holo-grid" />
          <div className="lb-holo-scanline" />
          <div className="lb-orb lb-orb-1" />
          <div className="lb-orb lb-orb-2" />
        </>
      )}

      {scene === "ai" && (
        <>
          <div className="lb-neural" />
          <div className="lb-orb lb-orb-ai-1" />
          <div className="lb-orb lb-orb-ai-2" />
        </>
      )}

      {scene === "premium" && (
        <>
          <div className="lb-lux-noir" />
          <div className="lb-gold-shimmer" />
          <div className="lb-orb lb-orb-gold" />
        </>
      )}

      {scene === "rewards" && (
        <>
          <div className="lb-gold-particles" />
          <div className="lb-orb lb-orb-gold" />
        </>
      )}

      {scene === "settings" && <div className="lb-geo" />}

      {scene === "profile" && (
        <>
          <div className="lb-orb lb-orb-1" />
          <div className="lb-orb lb-orb-2" />
        </>
      )}

      {scene === "islamic" && (
        <>
          <div className="lb-islamic-stars" />
          <div className="lb-orb lb-orb-ai-2" />
        </>
      )}

      {scene === "search" && (
        <>
          <div className="lb-orb lb-orb-1" />
          <div className="lb-orb lb-orb-ai-1" />
        </>
      )}

      {scene === "basket" && (
        <>
          <div className="lb-orb lb-orb-2" />
          <div className="lb-orb lb-orb-ai-2" />
        </>
      )}

      {(scene === "learning" || scene === "content") && <div className="lb-geo" />}
      {scene === "community" && <div className="lb-neural" />}

      {(scene === "home" || scene === "default") && (
        <>
          <div className="lb-orb lb-orb-1" />
          <div className="lb-orb lb-orb-2" />
          <div className="lb-orb lb-orb-3" />
        </>
      )}

      {/* Ramadan crescent overlay */}
      {mood === "ramadan" && <div className="lb-ramadan" />}

      {/* Top vignette so foreground text stays legible */}
      <div className="absolute inset-0 lb-vignette" />
    </div>
  );
};

export default LivingBackground;
