"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";

interface NavbarProps {
  showCenterTagline?: boolean;
}

export function Navbar({ showCenterTagline = true }: NavbarProps) {
  const { locale, setLocale, currentUser } = useApp();
  const [expanded, setExpanded] = useState(false);

  const navLinks = [
    { href: "/#pratinjau", label: locale === "id" ? "Pratinjau" : "Preview" },
    { href: "/#profesi", label: locale === "id" ? "16 Pohon" : "16 Trees" },
    { href: "/#peluang", label: locale === "id" ? "Peluang" : "Opportunities" },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      {/* =================================================================
          MOBILE (< md): Always-long rounded glassmorphic pill bar
         ================================================================= */}
      <div className="pointer-events-auto flex w-full max-w-[420px] items-center justify-between gap-2 rounded-full border border-white/70 bg-white/78 px-3.5 py-2 shadow-[0_12px_36px_-10px_rgba(30,27,22,0.20),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-xl md:hidden">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-full py-0.5 pl-0.5 pr-1"
        >
          <img
            src="/images/legit-emblem.png"
            alt="Legit emblem"
            className="h-7 w-7 object-contain"
          />
          <span className="font-display text-[19px] font-semibold tracking-tight text-light-primary">
            Legit
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLocale(locale === "id" ? "en" : "id")}
            aria-label={
              locale === "id"
                ? "Switch to English"
                : "Ganti ke Bahasa Indonesia"
            }
            className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant/80 bg-white/80 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-light-on-surface-variant uppercase"
          >
            <Icon name="translate" size={13} />
            <span>{locale}</span>
          </button>

          {currentUser ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs"
            >
              <img
                src="/images/tunas-avatar.png"
                alt="Tunas"
                className="h-4 w-4 rounded-full bg-tunas-cream object-cover"
              />
              <span className="max-w-[78px] truncate">
                {currentUser.name.split(" ")[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1 rounded-full bg-light-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs"
            >
              <span>{locale === "id" ? "Mulai Gratis" : "Start Free"}</span>
              <Icon name="arrow_forward" size={12} />
            </Link>
          )}
        </div>
      </div>

      {/* =================================================================
          DESKTOP (>= md): Short compact Legit glassmorphic pill that
          expands on hover + animated scaleX underline on nav links
         ================================================================= */}
      <div
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setExpanded(false);
          }
        }}
        className="pointer-events-auto hidden md:flex"
      >
        <div
          className={`flex items-center rounded-full border border-white/65 bg-white/72 px-3 py-2 shadow-[0_12px_36px_-10px_rgba(30,27,22,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-[background-color,border-color] duration-200 hover:border-light-primary/25 hover:bg-white/88 ${
            expanded ? "border-light-primary/25 bg-white/88" : ""
          }`}
        >
          {/* Compact Legit Brand Mark */}
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-1.5 py-0.5 focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <img
              src="/images/legit-emblem.png"
              alt="Legit emblem"
              className="h-7 w-7 object-contain"
            />
            <span className="font-display text-[20px] font-semibold tracking-tight text-light-primary">
              Legit
            </span>
          </Link>

          {/* Smooth Horizontal Hover Expand (CSS Grid 0fr -> 1fr) */}
          <div
            className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.2,0,0,1)]"
            style={{
              gridTemplateColumns: expanded ? "1fr" : "0fr",
              opacity: expanded ? 1 : 0,
            }}
          >
            <div className="min-w-0 overflow-hidden">
              <div className="flex items-center gap-5 whitespace-nowrap pl-5 pr-1">
                {showCenterTagline ? (
                  <nav
                    aria-label="Primary navigation"
                    className="flex items-center gap-5 text-[13px] font-medium text-light-on-surface-variant"
                  >
                    {navLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group relative py-1 transition-colors duration-120 hover:text-light-primary"
                      >
                        <span>{item.label}</span>
                        {/* Composite scaleX left-to-right animated underline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-light-primary transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                        />
                      </Link>
                    ))}
                  </nav>
                ) : null}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLocale(locale === "id" ? "en" : "id")}
                    aria-label={
                      locale === "id"
                        ? "Switch to English"
                        : "Ganti ke Bahasa Indonesia"
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant/80 bg-white/75 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-light-on-surface-variant uppercase transition-[background-color,color] duration-120 hover:bg-light-surface-container hover:text-light-on-surface"
                  >
                    <Icon name="translate" size={13} />
                    <span>{locale}</span>
                  </button>

                  {currentUser ? (
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full bg-light-primary px-3.5 py-1.5 text-[13px] font-semibold text-white transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                    >
                      <img
                        src="/images/tunas-avatar.png"
                        alt="Tunas"
                        className="h-5 w-5 rounded-full bg-tunas-cream object-cover"
                      />
                      <span className="max-w-[96px] truncate">
                        {currentUser.name.split(" ")[0]}
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href="/auth"
                      className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-4 py-1.5 text-[13px] font-semibold text-white shadow-xs transition-[transform,background-color] duration-120 hover:bg-light-primary-container active:scale-[0.97]"
                    >
                      <span>{locale === "id" ? "Mulai Gratis" : "Start Free"}</span>
                      <Icon name="arrow_forward" size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
