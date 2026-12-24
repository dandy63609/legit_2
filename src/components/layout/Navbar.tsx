"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";

const LINKS = [
  { href: "/#perjalanan", id: "Cara kerja", en: "How it works" },
  { href: "/#profesi", id: "Profesi", en: "Professions" },
  { href: "/#peluang", id: "Peluang", en: "Opportunities" },
  { href: "/#paket", id: "Harga", en: "Pricing" },
  { href: "/#faq", id: "FAQ", en: "FAQ" },
] as const;

export function Navbar() {
  const { locale, setLocale, currentUser } = useApp();
  const isId = locale === "id";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-3 md:top-4">
      {/* Glass pill: translucent white + blur, with a bright inner top edge */}
      <div className="pointer-events-auto mx-auto flex max-w-[420px] items-center justify-between gap-3 rounded-full border border-white/70 bg-white/55 ring-1 ring-light-primary/10 py-1.5 pl-3 pr-1.5 shadow-[0_10px_30px_-12px_rgba(30,27,22,0.25),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 md:max-w-[820px] md:pl-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full pr-1"
        >
          <img
            src="/images/legit-emblem-small.webp"
            alt=""
            className="h-7 w-7 shrink-0 object-contain md:h-8 md:w-8"
          />
          <span className="font-headline text-title-lg tracking-tight text-light-on-surface">
            Legit
          </span>
        </Link>

        <nav aria-label={isId ? "Navigasi utama" : "Main navigation"} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-full px-3 py-2 text-[13px] leading-[18px] font-medium text-light-on-surface transition-colors duration-120 hover:bg-white/80"
                >
                  {link[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLocale(isId ? "en" : "id")}
            aria-label={isId ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/70 bg-white/50 px-2.5 py-2 text-light-on-surface transition-colors duration-120 hover:bg-white/90"
          >
            <Icon name="translate" size={14} className="text-light-primary" />
            <span className="font-mono text-label-sm uppercase">{locale}</span>
          </button>

          <Link
            href={currentUser ? "/dashboard" : "/auth?mode=register"}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-4 py-2 text-[13px] leading-[18px] font-semibold text-light-on-primary transition-[transform,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95"
          >
            {currentUser ? (
              <>
                <img
                  src="/images/tunas-avatar-small.webp"
                  alt=""
                  className="h-5 w-5 rounded-full bg-tunas-cream object-cover"
                />
                <span className="max-w-[90px] truncate md:max-w-[120px]">
                  {currentUser.name.split(" ")[0]}
                </span>
              </>
            ) : (
              <span>{isId ? "Mulai Gratis" : "Start Free"}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
