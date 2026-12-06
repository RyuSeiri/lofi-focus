"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { ambientUrls } from "@/data/ambientUrls";

export default function AmbientMixer() {
  const { ambientSounds, toggleAmbientSound, setAmbientVolume } = useStore();
  const audiosRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  // Manage audio elements for each ambient sound
  useEffect(() => {
    ambientSounds.forEach((sound) => {
      let audio = audiosRef.current.get(sound.id);

      if (sound.enabled) {
        if (!audio) {
          const url = ambientUrls[sound.id];
          if (!url) return;
          audio = new Audio(url);
          audio.loop = true;
          audiosRef.current.set(sound.id, audio);
        }
        audio.volume = sound.volume;
        audio.play().catch(() => {});
      } else {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      }
    });
  }, [ambientSounds]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audiosRef.current.forEach((audio) => {
        audio.pause();
        audio.src = "";
      });
    };
  }, []);

  return (
    <div className="space-y-3">
      <p className="text-sm text-white/60 mb-2">
        混合多种环境音，打造你的专属氛围 ✨
      </p>
      {ambientSounds.map((sound) => (
        <div
          key={sound.id}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
            sound.enabled
              ? "bg-white/15 ring-1 ring-white/20"
              : "bg-white/5 hover:bg-white/10"
          }`}
        >
          <button
            onClick={() => toggleAmbientSound(sound.id)}
            className="text-xl min-w-[2rem] text-center"
            title={sound.name}
          >
            {sound.icon}
          </button>

          <span
            className={`text-sm flex-shrink-0 w-14 ${
              sound.enabled ? "text-white" : "text-white/50"
            }`}
          >
            {sound.name}
          </span>

          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={sound.volume}
            onChange={(e) =>
              setAmbientVolume(sound.id, Number(e.target.value))
            }
            disabled={!sound.enabled}
            className="slider flex-1"
          />

          <span className="w-8 text-right text-xs text-white/40">
            {Math.round(sound.volume * 100)}
          </span>
        </div>
      ))}
    </div>
  );
}
