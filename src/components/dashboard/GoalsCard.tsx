"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { REPORT_CARD } from "@/components/report/ReportCards";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { EASE_UI } from "@/lib/motion";
import { formatDate } from "@/lib/opportunities";

/** Rows open and close their own height, so the list never jumps. */
const ROW = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.2, ease: EASE_UI },
  className: "shrink-0 overflow-hidden",
};

export function GoalsCard() {
  const { locale, todos, toggleTodo, addTodo, removeTodo } = useApp();
  const isId = locale === "id";
  const [draft, setDraft] = useState("");
  const done = todos.filter((t) => t.completed).length;

  return (
    <article className={`flex flex-col gap-4 p-6 sm:p-7 ${REPORT_CARD}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-title-lg text-light-on-surface">{isId ? "Targetmu" : "Your goals"}</h2>
        {todos.length > 0 && (
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {done}/{todos.length}
          </span>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          addTodo(draft.trim(), isId ? "Target pribadi" : "Personal goal", "");
          setDraft("");
        }}
        className="flex gap-2"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={isId ? "Target baru" : "New goal"}
          placeholder={isId ? "Tulis target baru" : "Write a new goal"}
          className="min-w-0 flex-1 rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-base text-light-on-surface sm:text-body-md"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={isId ? "Tambah target" : "Add goal"}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md bg-light-primary text-light-on-primary transition-[scale,background-color] duration-120 hover:bg-light-primary-container enabled:active:scale-[0.95] disabled:cursor-default disabled:opacity-40"
        >
          <Icon name="add" size={18} />
        </button>
      </form>

      <ul className="flex max-h-80 flex-col overflow-y-auto">
        <AnimatePresence initial={false}>
          {todos.length === 0 && (
            <motion.li key="empty" {...ROW}>
              <p className="py-4 text-body-md text-light-on-surface-variant">
                {isId
                  ? "Belum ada target. Tulis sendiri, atau simpan dari daftar peluang."
                  : "No goals yet. Write your own, or save one from the opportunities."}
              </p>
            </motion.li>
          )}
          {todos.map((todo) => {
            const due = /^\d{4}-\d{2}-\d{2}$/.test(todo.dueLabel)
              ? formatDate(todo.dueLabel, locale)
              : todo.dueLabel;
            return (
              <motion.li key={todo.id} {...ROW}>
                <div className="group flex items-start gap-2 rounded-md py-2">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-light-primary"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={`text-body-md ${
                          todo.completed ? "text-light-on-surface-variant line-through" : "text-light-on-surface"
                        }`}
                      >
                        {todo.title}
                      </span>
                      <span className="text-label-sm text-light-on-surface-variant">
                        {[todo.subtitle, due].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeTodo(todo.id)}
                    aria-label={`${isId ? "Hapus" : "Delete"}: ${todo.title}`}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-light-outline transition-colors duration-120 hover:bg-light-surface-container hover:text-light-error"
                  >
                    <Icon name="delete" size={16} />
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </article>
  );
}
