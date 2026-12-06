"use client";

import { useEffect, useRef } from "react";
import {
  FaPlay,
  FaPause,
  FaForward,
  FaBackward,
  FaVolumeUp,
} from "react-icons/fa";
import { useStore } from "@/store/useStore";
import { tracks } from "@/data/tracks";

export default function MusicPlayer() {
  const {
    isPlaying,
    currentTrackIndex,
    musicVolume,
    setIsPlaying,
    setCurrentTrackIndex,
    setMusicVolume,
  } = useStore();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const track = tracks[currentTrackIndex];

  // Create / update audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = false;
      audioRef.current.addEventListener("ended", () => {
        // Advance to next track on end
        const nextIndex = (useStore.getState().currentTrackIndex + 1) % tracks.length;
        useStore.getState().setCurrentTrackIndex(nextIndex);
      });
    }
    audioRef.current.src = track.src;
    audioRef.current.volume = musicVolume;

    if (isPlaying) {
      audioRef.current.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackIndex]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = musicVolume;
  }, [musicVolume]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const prev = () =>
    setCurrentTrackIndex(
      (currentTrackIndex - 1 + tracks.length) % tracks.length
    );
  const next = () =>
    setCurrentTrackIndex((currentTrackIndex + 1) % tracks.length);

  return (
    <div className="space-y-4">
      {/* Track info */}
      <div className="flex items-center gap-3">
        <span className="text-4xl">{track.cover}</span>
        <div>
          <h3 className="font-semibold text-white">{track.title}</h3>
          <p className="text-sm text-white/60">{track.artist}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6">
        <button
          onClick={prev}
          className="text-white/70 hover:text-white transition-colors"
        >
          <FaBackward size={18} />
        </button>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors"
        >
          {isPlaying ? <FaPause size={18} /> : <FaPlay size={18} />}
        </button>
        <button
          onClick={next}
          className="text-white/70 hover:text-white transition-colors"
        >
          <FaForward size={18} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2">
        <FaVolumeUp className="text-white/60" size={14} />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={musicVolume}
          onChange={(e) => setMusicVolume(Number(e.target.value))}
          className="slider flex-1"
        />
        <span className="w-8 text-right text-xs text-white/60">
          {Math.round(musicVolume * 100)}
        </span>
      </div>

      {/* Track list */}
      <div className="mt-2 space-y-1">
        {tracks.map((t, i) => (
          <button
            key={i}
            onClick={() => {
              setCurrentTrackIndex(i);
              setIsPlaying(true);
            }}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              i === currentTrackIndex
                ? "bg-white/20 text-white"
                : "text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="mr-2">{t.cover}</span>
            {t.title}{" "}
            <span className="text-white/40">— {t.artist}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
