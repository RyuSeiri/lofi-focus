"use client";

import { useEffect } from "react";
import { FaPlay, FaPause, FaRedo } from "react-icons/fa";
import { useStore } from "@/store/useStore";
import { useTimer } from "@/hooks/useTimer";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function PomodoroTimer() {
  const {
    isTimerRunning,
    isBreak,
    timeLeft,
    pomodoroMinutes,
    breakMinutes,
    completedPomodoros,
    setIsTimerRunning,
    setPomodoroMinutes,
    setBreakMinutes,
    resetTimer,
  } = useStore();

  useTimer();

  // Request notification permission
  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const totalSeconds = isBreak ? breakMinutes * 60 : pomodoroMinutes * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;

  // SVG circle params
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Circular timer */}
      <div className="relative flex items-center justify-center">
        <svg width="220" height="220" className="-rotate-90">
          {/* Background circle */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="6"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            stroke={isBreak ? "#34d399" : "#f97316"}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-xs text-white/50 mb-1">
            {isBreak ? "☕ 休息中" : "🍅 专注中"}
          </span>
          <span className="text-4xl font-mono font-bold text-white">
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsTimerRunning(!isTimerRunning)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors"
        >
          {isTimerRunning ? <FaPause size={18} /> : <FaPlay size={18} />}
        </button>
        <button
          onClick={resetTimer}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-colors"
        >
          <FaRedo size={14} />
        </button>
      </div>

      {/* Stats */}
      <div className="text-center text-sm text-white/60">
        今日完成 <span className="text-white font-semibold">{completedPomodoros}</span> 个番茄 🍅
      </div>

      {/* Settings */}
      <div className="grid grid-cols-2 gap-3 w-full pt-2">
        <div className="space-y-1">
          <label className="text-xs text-white/50">专注 (分钟)</label>
          <select
            value={pomodoroMinutes}
            onChange={(e) => setPomodoroMinutes(Number(e.target.value))}
            disabled={isTimerRunning}
            className="w-full rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white border border-white/10 focus:outline-none focus:ring-1 focus:ring-white/30"
          >
            {[15, 20, 25, 30, 45, 60].map((m) => (
              <option key={m} value={m} className="bg-gray-900">
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-white/50">休息 (分钟)</label>
          <select
            value={breakMinutes}
            onChange={(e) => setBreakMinutes(Number(e.target.value))}
            disabled={isTimerRunning}
            className="w-full rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white border border-white/10 focus:outline-none focus:ring-1 focus:ring-white/30"
          >
            {[3, 5, 10, 15, 20].map((m) => (
              <option key={m} value={m} className="bg-gray-900">
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
