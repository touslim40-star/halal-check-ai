import { useEffect, useRef, useState, type ReactNode } from "react";

type DeferredMountProps = {
  children: ReactNode;
  rootMargin?: string;
  className?: string;
};

/**
 * Mounts below-the-fold UI shortly before it enters the viewport.
 * This keeps non-essential widgets and their code out of the initial render.
 */
export default function DeferredMount({
  children,
  rootMargin = "480px 0px",
  className,
}: DeferredMountProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let observer: IntersectionObserver;
    try {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setReady(true);
            observer.disconnect();
          }
        },
        { rootMargin },
      );
      observer.observe(host);
    } catch {
      // Older browsers can still render the deferred sections after a brief delay.
      const timer = window.setTimeout(() => setReady(true), 120);
      return () => window.clearTimeout(timer);
    }

    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={hostRef} className={className}>
      {ready ? children : <span aria-hidden="true" className="block min-h-10" />}
    </div>
  );
}
