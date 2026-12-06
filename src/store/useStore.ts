import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ───────────────────────────────────────────────────────
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type BackgroundTheme =
  | "rain"
  | "night-sky"
  | "aurora"
  | "fireplace"
  | "ocean";

export interface AmbientSound {
  id: string;
  name: string;
  icon: string;
  volume: number;
  enabled: boolean;
}

interface AppState {
  // ── Music ──
  isPlaying: boolean;
  currentTrackIndex: number;
  musicVolume: number;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTrackIndex: (index: number) => void;
  setMusicVolume: (volume: number) => void;

  // ── Ambient Sounds ──
  ambientSounds: AmbientSound[];
  toggleAmbientSound: (id: string) => void;
  setAmbientVolume: (id: string, volume: number) => void;

  // ── Pomodoro ──
  pomodoroMinutes: number;
  breakMinutes: number;
  isTimerRunning: boolean;
  isBreak: boolean;
  timeLeft: number;
  completedPomodoros: number;
  setPomodoroMinutes: (min: number) => void;
  setBreakMinutes: (min: number) => void;
  setIsTimerRunning: (running: boolean) => void;
  setIsBreak: (isBreak: boolean) => void;
  setTimeLeft: (time: number) => void;
  incrementCompletedPomodoros: () => void;
  resetTimer: () => void;

  // ── Todos ──
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;

  // ── UI ──
  backgroundTheme: BackgroundTheme;
  setBackgroundTheme: (theme: BackgroundTheme) => void;
  showPanel: boolean;
  setShowPanel: (show: boolean) => void;
  activeTab: "music" | "ambient" | "timer" | "todo";
  setActiveTab: (tab: "music" | "ambient" | "timer" | "todo") => void;
}

// ─── Default ambient sounds ─────────────────────────────────────
const defaultAmbientSounds: AmbientSound[] = [
  { id: "rain", name: "雨声", icon: "🌧️", volume: 0.5, enabled: false },
  { id: "thunder", name: "雷声", icon: "⛈️", volume: 0.3, enabled: false },
  { id: "fire", name: "壁炉", icon: "🔥", volume: 0.5, enabled: false },
  { id: "wind", name: "风声", icon: "🌬️", volume: 0.4, enabled: false },
  { id: "birds", name: "鸟鸣", icon: "🐦", volume: 0.4, enabled: false },
  { id: "waves", name: "海浪", icon: "🌊", volume: 0.5, enabled: false },
  { id: "cafe", name: "咖啡厅", icon: "☕", volume: 0.3, enabled: false },
  { id: "keyboard", name: "键盘", icon: "⌨️", volume: 0.2, enabled: false },
];

// ─── Store ───────────────────────────────────────────────────────
export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // ── Music ──
      isPlaying: false,
      currentTrackIndex: 0,
      musicVolume: 0.5,
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      setCurrentTrackIndex: (index) => set({ currentTrackIndex: index }),
      setMusicVolume: (volume) => set({ musicVolume: volume }),

      // ── Ambient Sounds ──
      ambientSounds: defaultAmbientSounds,
      toggleAmbientSound: (id) =>
        set((state) => ({
          ambientSounds: state.ambientSounds.map((s) =>
            s.id === id ? { ...s, enabled: !s.enabled } : s
          ),
        })),
      setAmbientVolume: (id, volume) =>
        set((state) => ({
          ambientSounds: state.ambientSounds.map((s) =>
            s.id === id ? { ...s, volume } : s
          ),
        })),

      // ── Pomodoro ──
      pomodoroMinutes: 25,
      breakMinutes: 5,
      isTimerRunning: false,
      isBreak: false,
      timeLeft: 25 * 60,
      completedPomodoros: 0,
      setPomodoroMinutes: (min) =>
        set({ pomodoroMinutes: min, timeLeft: min * 60 }),
      setBreakMinutes: (min) => set({ breakMinutes: min }),
      setIsTimerRunning: (running) => set({ isTimerRunning: running }),
      setIsBreak: (isBreak) => set({ isBreak }),
      setTimeLeft: (time) => set({ timeLeft: time }),
      incrementCompletedPomodoros: () =>
        set((state) => ({
          completedPomodoros: state.completedPomodoros + 1,
        })),
      resetTimer: () =>
        set((state) => ({
          isTimerRunning: false,
          isBreak: false,
          timeLeft: state.pomodoroMinutes * 60,
        })),

      // ── Todos ──
      todos: [],
      addTodo: (text) =>
        set((state) => ({
          todos: [
            ...state.todos,
            {
              id: crypto.randomUUID(),
              text,
              completed: false,
              createdAt: Date.now(),
            },
          ],
        })),
      toggleTodo: (id) =>
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),
      deleteTodo: (id) =>
        set((state) => ({
          todos: state.todos.filter((t) => t.id !== id),
        })),

      // ── UI ──
      backgroundTheme: "rain",
      setBackgroundTheme: (theme) => set({ backgroundTheme: theme }),
      showPanel: true,
      setShowPanel: (show) => set({ showPanel: show }),
      activeTab: "music",
      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: "lofi-focus-storage",
      partialize: (state) => ({
        todos: state.todos,
        pomodoroMinutes: state.pomodoroMinutes,
        breakMinutes: state.breakMinutes,
        completedPomodoros: state.completedPomodoros,
        backgroundTheme: state.backgroundTheme,
        musicVolume: state.musicVolume,
        ambientSounds: state.ambientSounds,
      }),
    }
  )
);
