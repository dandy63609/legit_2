"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { EdgeLight } from "@/components/motion/EdgeLight";
import { Icon } from "@/components/ui/Icon";

/** Leads to the full 45-scenario test, through sign-up for visitors without an account. */
export function StartTestLink({
  children,
  className = "",
  lit = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** A streak of light runs once around the button when it appears */
  lit?: boolean;
}) {
  const { currentUser } = useApp();
  return (
    <Link
      href={currentUser ? "/quiz" : "/auth?mode=register&next=/quiz"}
      className={`relative inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-label-lg text-light-on-primary shadow-sm transition-[scale,background-color] duration-120 ease-out hover:bg-light-primary-container active:scale-95 ${lit ? "h-12" : ""} ${className}`}
    >
      {lit && <EdgeLight height={48} delay={420} />}
      {children}
      <Icon name="arrow_forward" size={16} />
    </Link>
  );
}
