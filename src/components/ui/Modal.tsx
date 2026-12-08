"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE_EXIT, EASE_UI } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  badge?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  badge,
  maxWidthClass = "max-w-md",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title || "Dialog"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_UI }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E1B16]/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 6,
              transition: { duration: 0.16, ease: EASE_EXIT },
            }}
            transition={{
              duration: 0.24,
              ease: EASE_UI,
            }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-[28px] border border-light-outline-variant bg-light-surface p-6 shadow-[0_24px_60px_-16px_rgba(30,27,22,0.24)]`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                {badge ? (
                  <span className="inline-flex items-center rounded-full bg-light-surface-variant px-3 py-1 font-mono text-[11px] font-medium text-light-primary">
                    {badge}
                  </span>
                ) : null}
                {title ? (
                  <h2 className="mt-2 font-display text-[26px] font-semibold leading-tight text-light-on-surface">
                    {title}
                  </h2>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant transition-[transform,background-color] duration-120 hover:bg-light-surface-container active:scale-[0.95]"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
