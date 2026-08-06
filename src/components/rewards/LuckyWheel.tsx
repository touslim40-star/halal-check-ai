import { useEffect, useMemo, useRef, useState } from "react";

export type WheelPrize = {
  label: string;
  points: number;
  color: string;
  emoji: string;
};

type Props = {
  prizes: WheelPrize[];
  /** rotation in degrees, controlled by the parent */
  rotation: number;
  spinning: boolean;
  durationMs: number;
  soundOn?: boolean;
};

/**
 * Premium 3D-looking lucky wheel.
 * Pure presentation: the parent owns the rotation so the stop angle can be
 * derived from the server-selected prize index (perfect accuracy, no drift).
 */
const LuckyWheel = ({ prizes, rotation, spinning, durationMs, soundOn = true }: Props) => {
  const n = prizes.length;
  const slice = 360 / n;
  const audioRef = useRef<AudioContext | null>(null);
  const tickRef = useRef<number | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  const tick = () => {
    if (!soundOn) return;
    try {
      audioRef.current ||= new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 1200;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {
      /* audio unavailable */
    }
  };

  // Tick sound that slows down like a real wheel
  useEffect(() => {
    if (!spinning || reduced) return;
    const start = performance.now();
    const loop = () => {
      const t = Math.min((performance.now() - start) / durationMs, 1);
      if (t >= 1) return;
      tick();
      // ease-out: gaps grow from 45ms to ~420ms
      const gap = 45 + Math.pow(t, 2.2) * 400;
      tickRef.current = window.setTimeout(loop, gap);
    };
    loop();
    return () => {
      if (tickRef.current) window.clearTimeout(tickRef.current);
    };
  }, [spinning, durationMs, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const gradient = useMemo(
    () =>
      `conic-gradient(${prizes
        .map((p, i) => `${p.color} ${i * slice}deg ${(i + 1) * slice}deg`)
        .join(",")})`,
    [prizes, slice],
  );

  return (
    <div className="relative mx-auto" style={{ perspective: "900px", width: 280, height: 280 }}>
      {/* glow */}
      <div className="absolute inset-0 rounded-full blur-2xl opacity-50 bg-gradient-to-br from-primary via-amber-400 to-primary" />

      <div
        className="relative w-full h-full"
        style={{ transform: "rotateX(14deg)", transformStyle: "preserve-3d" }}
      >
        {/* outer bezel with LEDs */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-amber-200 via-amber-500 to-amber-700 shadow-2xl">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="rw-led absolute w-2 h-2 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.8)]"
              style={{
                top: "50%",
                left: "50%",
                animationDelay: `${(i % 8) * 0.12}s`,
                transform: `rotate(${i * (360 / 16)}deg) translateY(-131px) translate(-50%, -50%)`,
              }}
            />
          ))}
        </div>

        {/* wheel face */}
        <div
          className="absolute rounded-full overflow-hidden will-change-transform"
          style={{
            inset: 14,
            background: gradient,
            transform: `rotate(${rotation}deg)`,
            transition: reduced
              ? "none"
              : `transform ${durationMs}ms cubic-bezier(0.12, 0.66, 0.05, 1)`,
            boxShadow: "inset 0 0 40px rgba(0,0,0,0.35)",
          }}
        >
          {/* slice separators */}
          {prizes.map((_, i) => (
            <div
              key={`sep-${i}`}
              className="absolute left-1/2 top-1/2 origin-top bg-white/40"
              style={{
                width: 2,
                height: "50%",
                transform: `rotate(${i * slice}deg)`,
              }}
            />
          ))}
          {/* labels */}
          {prizes.map((p, i) => (
            <div
              key={`lbl-${i}`}
              className="absolute left-1/2 top-1/2 text-white text-[11px] font-extrabold whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
              style={{
                transform: `rotate(${(i + 0.5) * slice}deg) translateY(-96px) translateX(-50%)`,
              }}
            >
              <span className="block text-center text-base leading-none">{p.emoji}</span>
              <span className="block text-center">{p.label}</span>
            </div>
          ))}
          {/* gloss */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_18%,rgba(255,255,255,0.45),transparent_55%)]" />
        </div>

        {/* hub */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-amber-100 to-amber-500 border-4 border-white shadow-xl grid place-items-center text-xl">
          🕋
        </div>

        {/* pointer */}
        <div className="absolute left-1/2 -top-1 -translate-x-1/2 z-10">
          <div
            className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[26px] border-l-transparent border-r-transparent border-t-destructive drop-shadow-lg"
            style={{ transform: spinning ? "translateY(2px)" : "none", transition: "transform .12s" }}
          />
        </div>
      </div>
    </div>
  );
};

export default LuckyWheel;
