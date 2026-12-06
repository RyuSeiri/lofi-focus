"use client";

import { useState } from "react";
import { FaPlus, FaTrash, FaCheck } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/useStore";

export default function TodoList() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useStore();
  const [input, setInput] = useState("");

  const handleAdd = () => {
    const text = input.trim();
    if (!text) return;
    addTodo(text);
    setInput("");
  };

  const completed = todos.filter((t) => t.completed).length;

  return (
    <div className="space-y-3">
      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="添加新任务..."
          className="flex-1 rounded-xl bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/40 border border-white/10 focus:outline-none focus:ring-1 focus:ring-white/30 transition-colors"
        />
        <button
          onClick={handleAdd}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors"
        >
          <FaPlus size={14} />
        </button>
      </div>

      {/* Stats */}
      {todos.length > 0 && (
        <p className="text-xs text-white/50">
          {completed}/{todos.length} 已完成
        </p>
      )}

      {/* Todo list */}
      <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
        <AnimatePresence>
          {todos.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                todo.completed
                  ? "bg-white/5"
                  : "bg-white/10 hover:bg-white/15"
              }`}
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition-colors ${
                  todo.completed
                    ? "border-green-400/50 bg-green-400/20 text-green-300"
                    : "border-white/20 hover:border-white/40"
                }`}
              >
                {todo.completed && <FaCheck size={10} />}
              </button>
              <span
                className={`flex-1 text-sm transition-colors ${
                  todo.completed
                    ? "text-white/30 line-through"
                    : "text-white/90"
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="text-white/0 group-hover:text-white/40 hover:!text-red-400 transition-colors"
              >
                <FaTrash size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {todos.length === 0 && (
        <div className="py-8 text-center text-white/30 text-sm">
          <p className="text-2xl mb-2">📝</p>
          <p>还没有任务</p>
          <p className="text-xs mt-1">添加一些今天要完成的事项吧</p>
        </div>
      )}
    </div>
  );
}
