"use client";

import AnimatedBackground from "@/components/AnimatedBackground";
import Clock from "@/components/Clock";
import ControlPanel from "@/components/ControlPanel";
import ThemeSelector from "@/components/ThemeSelector";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Animated background layer */}
      <AnimatedBackground />

      {/* Center content — clock */}
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <Clock />
      </div>

      {/* Control panel (sidebar) */}
      <ControlPanel />

      {/* Theme selector (bottom bar) */}
      <ThemeSelector />
    </main>
  );
}
