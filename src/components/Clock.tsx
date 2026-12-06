"use client";

import { useState, useEffect } from "react";

export default function Clock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!time) return null;

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");

  const greeting =
    time.getHours() < 6
      ? "🌙 深夜好"
      : time.getHours() < 12
      ? "🌅 早上好"
      : time.getHours() < 18
      ? "☀️ 下午好"
      : "🌆 晚上好";

  const dateStr = time.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <div className="text-center select-none">
      <p className="text-lg text-white/50 mb-2">{greeting}</p>
      <h1 className="text-8xl font-extralight text-white tracking-widest font-mono">
        {hours}
        <span className="animate-pulse">:</span>
        {minutes}
      </h1>
      <p className="mt-3 text-white/40 text-sm">{dateStr}</p>
    </div>
  );
}
