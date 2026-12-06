"use client";

import { useEffect, useRef, useCallback } from "react";
import { useStore } from "@/store/useStore";

export function useTimer() {
  const {
    isTimerRunning,
    isBreak,
    timeLeft,
    pomodoroMinutes,
    breakMinutes,
    setTimeLeft,
    setIsTimerRunning,
    setIsBreak,
    incrementCompletedPomodoros,
  } = useStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playNotification = useCallback(() => {
    // Simple notification sound using Web Audio API
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.15); // G5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Audio not available
    }
  }, []);

  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isTimerRunning, timeLeft, setTimeLeft]);

  // Handle timer reaching zero
  useEffect(() => {
    if (timeLeft <= 0 && isTimerRunning) {
      setIsTimerRunning(false);
      playNotification();

      if (!isBreak) {
        // Work session ended → start break
        incrementCompletedPomodoros();
        setIsBreak(true);
        setTimeLeft(breakMinutes * 60);
        // Show browser notification
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("🍅 专注结束！", {
            body: "休息一下吧~",
            icon: "🍅",
          });
        }
      } else {
        // Break ended → start work
        setIsBreak(false);
        setTimeLeft(pomodoroMinutes * 60);
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("💪 休息结束！", {
            body: "继续加油！",
            icon: "💪",
          });
        }
      }
    }
  }, [
    timeLeft,
    isTimerRunning,
    isBreak,
    breakMinutes,
    pomodoroMinutes,
    setTimeLeft,
    setIsTimerRunning,
    setIsBreak,
    incrementCompletedPomodoros,
    playNotification,
  ]);

  return { audioRef };
}
