"use client";

import { useState, useEffect, useMemo } from "react";
import { useStore } from "@/store/useStore";
import type { BackgroundTheme } from "@/store/useStore";

/** CSS-only animated backgrounds keyed by theme id */
const themeStyles: Record<BackgroundTheme, string> = {
  rain: "bg-gradient-to-b from-slate-900 via-slate-800 to-indigo-950",
  "night-sky": "bg-gradient-to-b from-gray-950 via-indigo-950 to-violet-950",
  aurora: "bg-gradient-to-br from-emerald-950 via-teal-900 to-cyan-950",
  fireplace: "bg-gradient-to-b from-amber-950 via-orange-950 to-red-950",
  ocean: "bg-gradient-to-b from-blue-950 via-cyan-900 to-teal-950",
};

/** Seeded pseudo-random to avoid hydration mismatch */
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/** Generate particles client-side only */
function useParticles(count: number) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const particles = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      r1: seededRandom(i * 17 + 1),
      r2: seededRandom(i * 31 + 2),
      r3: seededRandom(i * 53 + 3),
      r4: seededRandom(i * 71 + 4),
    }));
  }, [count, mounted]);

  return { mounted, particles };
}

/* ── Individual overlay components (hooks called unconditionally) ── */

function RainOverlay() {
  const { mounted, particles } = useParticles(80);
  if (!mounted) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="rain-drop absolute bg-blue-300/20"
          style={{
            left: `${p.r1 * 100}%`,
            animationDelay: `${p.r2 * 2}s`,
            animationDuration: `${0.5 + p.r3 * 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}

function NightSkyOverlay() {
  const { mounted, particles } = useParticles(120);
  if (!mounted) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="star absolute rounded-full bg-white"
          style={{
            width: `${1 + p.r1 * 2}px`,
            height: `${1 + p.r1 * 2}px`,
            left: `${p.r2 * 100}%`,
            top: `${p.r3 * 100}%`,
            animationDelay: `${p.r4 * 4}s`,
            animationDuration: `${2 + p.r1 * 3}s`,
          }}
        />
      ))}
    </div>
  );
}

function AuroraOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="aurora-wave absolute -top-1/4 left-0 h-1/2 w-full opacity-30" />
      <div className="aurora-wave-2 absolute -top-1/3 left-0 h-1/2 w-full opacity-20" />
    </div>
  );
}

function FireplaceOverlay() {
  const { mounted, particles } = useParticles(30);
  if (!mounted) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="ember absolute rounded-full"
          style={{
            width: `${2 + p.r1 * 4}px`,
            height: `${2 + p.r1 * 4}px`,
            left: `${30 + p.r2 * 40}%`,
            bottom: `${p.r3 * 20}%`,
            animationDelay: `${p.r4 * 3}s`,
            animationDuration: `${2 + p.r1 * 3}s`,
            backgroundColor: `hsl(${20 + p.r2 * 30}, 100%, ${50 + p.r3 * 30}%)`,
          }}
        />
      ))}
    </div>
  );
}

function OceanOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="ocean-wave absolute bottom-0 left-0 h-1/3 w-[200%]" />
      <div className="ocean-wave-2 absolute bottom-0 left-0 h-1/4 w-[200%]" />
    </div>
  );
}

/** Map themes → overlay components */
const overlays: Record<BackgroundTheme, React.FC> = {
  rain: RainOverlay,
  "night-sky": NightSkyOverlay,
  aurora: AuroraOverlay,
  fireplace: FireplaceOverlay,
  ocean: OceanOverlay,
};

export default function AnimatedBackground() {
  const { backgroundTheme } = useStore();
  const OverlayComponent = overlays[backgroundTheme];

  return (
    <div
      className={`fixed inset-0 transition-colors duration-1000 ${themeStyles[backgroundTheme]}`}
    >
      <OverlayComponent />
    </div>
  );
}
