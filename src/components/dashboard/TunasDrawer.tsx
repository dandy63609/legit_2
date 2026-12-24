"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TunasChat } from "@/components/pro/TunasChat";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { DAILY_QUESTION_LIMIT, loadPro } from "@/lib/pro";

/** Floating Tunas button that opens the chatbot, or explains Pohon Pro to students without it. */
export function TunasDrawer({ userId }: { userId: string }) {
  const { locale, isCloudMode, savedResult } = useApp();
  const isId = locale === "id";
  const [open, setOpen] = useState(false);
  const [access, setAccess] = useState<"unknown" | "active" | "none">("unknown");
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const show = () => {
    setOpen(true);
    if (access === "active") return;
    if (!isCloudMode) {
      setAccess("none");
      return;
    }
    loadPro(userId).then(
      (pro) => setAccess(pro.active ? "active" : "none"),
      () => setAccess("none")
    );
  };

  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      openerRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-label={isId ? "Tanya Tunas" : "Ask Tunas"}
        className="fixed bottom-24 right-4 z-30 flex cursor-pointer items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface p-1.5 text-label-lg text-light-on-surface shadow-[var(--shadow-botanical)] transition-transform duration-120 ease-out active:scale-95 md:bottom-6 md:right-6"
      >
        <img src="/images/tunas-avatar-small.webp" alt="" className="h-11 w-11 rounded-full bg-tunas-cream object-cover" />
        <span className="hidden pr-3.5 2xl:inline">{isId ? "Tanya Tunas" : "Ask Tunas"}</span>
      </button>

      <div
        role="dialog"
        aria-label={isId ? "Tanya Tunas" : "Ask Tunas"}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-light-outline-variant bg-light-surface shadow-[var(--shadow-botanical)] transition-transform duration-280 ease-[var(--ease-out-ui)] motion-reduce:transition-none sm:w-[400px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label={isId ? "Tutup" : "Close"}
          className="absolute right-3 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-120 hover:bg-light-surface-container"
        >
          <Icon name="close" size={18} />
        </button>

        {access === "active" && savedResult ? (
          <TunasChat userId={userId} fill />
        ) : access === "unknown" ? (
          <p className="m-auto text-body-md text-light-on-surface-variant">{isId ? "Memuat..." : "Loading..."}</p>
        ) : (
          <div className="m-auto flex flex-col items-center gap-4 px-8 text-center">
            <img src="/images/tunas-reading-small.webp" alt="" className="h-32 w-32 object-contain" />
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {isId ? "Tunas bisa menemanimu" : "Tunas can guide you"}
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              {savedResult
                ? isId
                  ? `Dengan Pohon Pro, kamu bisa bertanya ${DAILY_QUESTION_LIMIT} kali sehari ke chatbot AI yang sudah tahu hasilmu.`
                  : `With Pohon Pro, you can ask an AI chatbot that knows your result ${DAILY_QUESTION_LIMIT} questions a day.`
                : isId
                  ? "Selesaikan 45 skenario dulu, gratis, supaya Tunas tahu profesi yang dekat denganmu."
                  : "Finish the 45 scenarios first, for free, so Tunas knows which professions are close to you."}
            </p>
            <Link
              href={savedResult ? "/pro" : "/quiz?resume=1"}
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container"
            >
              {savedResult
                ? isId
                  ? "Lihat Pohon Pro"
                  : "See Pohon Pro"
                : isId
                  ? "Lanjutkan skenario"
                  : "Continue scenarios"}
              <Icon name="arrow_forward" size={16} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
