"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FaMusic, FaCloudRain, FaClock, FaListUl, FaTimes, FaBars } from "react-icons/fa";
import { useStore } from "@/store/useStore";
import MusicPlayer from "./MusicPlayer";
import AmbientMixer from "./AmbientMixer";
import PomodoroTimer from "./PomodoroTimer";
import TodoList from "./TodoList";

const tabs = [
  { id: "music" as const, label: "音乐", icon: FaMusic },
  { id: "ambient" as const, label: "氛围", icon: FaCloudRain },
  { id: "timer" as const, label: "番茄钟", icon: FaClock },
  { id: "todo" as const, label: "待办", icon: FaListUl },
];

export default function ControlPanel() {
  const { showPanel, setShowPanel, activeTab, setActiveTab } = useStore();

  return (
    <>
      {/* Toggle button (visible when panel is closed) */}
      {!showPanel && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setShowPanel(true)}
          className="fixed top-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-2xl bg-black/40 backdrop-blur-xl text-white/80 hover:text-white hover:bg-black/60 transition-colors border border-white/10"
        >
          <FaBars size={18} />
        </motion.button>
      )}

      {/* Panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-4 right-4 bottom-4 z-50 w-[360px] max-w-[calc(100vw-2rem)]"
          >
            <div className="h-full rounded-3xl bg-black/40 backdrop-blur-2xl border border-white/10 flex flex-col overflow-hidden shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-2">
                <h2 className="text-lg font-semibold text-white/90">
                  🎧 Lo-fi Focus
                </h2>
                <button
                  onClick={() => setShowPanel(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <FaTimes size={14} />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-4 py-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-xs transition-colors ${
                      activeTab === tab.id
                        ? "bg-white/15 text-white"
                        : "text-white/50 hover:text-white/80 hover:bg-white/5"
                    }`}
                  >
                    <tab.icon size={16} />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-5 py-3 custom-scrollbar">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    {activeTab === "music" && <MusicPlayer />}
                    {activeTab === "ambient" && <AmbientMixer />}
                    {activeTab === "timer" && <PomodoroTimer />}
                    {activeTab === "todo" && <TodoList />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
