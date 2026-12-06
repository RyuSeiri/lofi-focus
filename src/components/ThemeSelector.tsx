"use client";

import { useStore } from "@/store/useStore";
import type { BackgroundTheme } from "@/store/useStore";

const themes: { id: BackgroundTheme; label: string; icon: string }[] = [
  { id: "rain", label: "雨夜", icon: "🌧️" },
  { id: "night-sky", label: "星空", icon: "🌌" },
  { id: "aurora", label: "极光", icon: "🌈" },
  { id: "fireplace", label: "壁炉", icon: "🔥" },
  { id: "ocean", label: "海洋", icon: "🌊" },
];

export default function ThemeSelector() {
  const { backgroundTheme, setBackgroundTheme } = useStore();

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="flex gap-2 rounded-2xl bg-black/40 backdrop-blur-xl px-3 py-2 border border-white/10">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => setBackgroundTheme(theme.id)}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 transition-all ${
              backgroundTheme === theme.id
                ? "bg-white/20 scale-110"
                : "hover:bg-white/10"
            }`}
            title={theme.label}
          >
            <span className="text-lg">{theme.icon}</span>
            <span className="text-[10px] text-white/60">{theme.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
