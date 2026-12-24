import React from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Locale } from "@/types/legit";

export type DashboardTab = "summary" | "opportunities";

const ITEM =
  "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center text-label-sm transition-colors duration-120";
const IDLE = "text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface";
const ACTIVE = "bg-light-surface-variant font-semibold text-light-primary";

/** Slim sidebar on wide screens, bottom bar on phones. */
export function DashboardShell({
  locale,
  onToggleLocale,
  activeTab,
  onTabChange,
  hasResult,
  children,
}: {
  locale: Locale;
  onToggleLocale: () => void;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  hasResult: boolean;
  children: React.ReactNode;
}) {
  const isId = locale === "id";
  const tabs: { id: DashboardTab; icon: IconName; label: string }[] = [
    { id: "summary", icon: "home", label: isId ? "Ringkasan" : "Summary" },
    { id: "opportunities", icon: "workspace_premium", label: isId ? "Peluang" : "Explore" },
  ];
  const links: { href: string; icon: IconName; label: string }[] = [
    hasResult
      ? { href: "/result", icon: "monitoring", label: isId ? "Laporan" : "Report" }
      : { href: "/quiz?resume=1", icon: "monitoring", label: isId ? "Skenario" : "Scenarios" },
    { href: "/pro", icon: "menu_book", label: isId ? "Kurikulum" : "Curriculum" },
  ];

  return (
    <div className="legit-route-enter min-h-screen bg-light-surface-container-low md:grid md:grid-cols-[96px_minmax(0,1fr)]">
      <aside className="fixed inset-x-0 bottom-0 z-30 border-t border-light-outline-variant bg-light-surface pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:flex md:h-screen md:flex-col md:border-r md:border-t-0 md:px-2 md:py-5">
        <Link
          href="/"
          aria-label={isId ? "Beranda Legit" : "Legit home"}
          className="mx-auto mb-6 hidden md:block"
        >
          <img src="/images/legit-emblem-small.webp" alt="" className="h-11 w-11 object-contain" />
        </Link>

        <nav aria-label={isId ? "Navigasi dashboard" : "Dashboard navigation"}>
          <ul className="grid grid-cols-4 gap-1 p-2 md:grid-cols-1 md:p-0">
            {tabs.map((tab) => (
              <li key={tab.id}>
                <button
                  type="button"
                  aria-current={activeTab === tab.id ? "page" : undefined}
                  onClick={() => onTabChange(tab.id)}
                  className={`w-full ${ITEM} ${activeTab === tab.id ? ACTIVE : IDLE}`}
                >
                  <Icon name={tab.icon} size={20} />
                  {tab.label}
                </button>
              </li>
            ))}
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={`${ITEM} ${IDLE}`}>
                  <Icon name={link.icon} size={20} />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto hidden flex-col gap-1 md:flex">
          <button
            type="button"
            onClick={onToggleLocale}
            aria-label={isId ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
            className={`${ITEM} ${IDLE}`}
          >
            <Icon name="translate" size={20} />
            {locale.toUpperCase()}
          </button>
          <Link href="/profil" className={`${ITEM} ${IDLE}`}>
            <img
              src="/images/tunas-avatar-small.webp"
              alt=""
              className="h-8 w-8 rounded-full border border-light-outline-variant bg-tunas-cream object-cover"
            />
            {isId ? "Profil" : "Profile"}
          </Link>
        </div>
      </aside>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-44 pt-5 sm:px-6 md:pb-28 md:pt-8 lg:px-8">
        {/* The sidebar's language and profile controls, for phones */}
        <div className="flex items-center justify-between md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <img src="/images/legit-emblem-small.webp" alt="" className="h-8 w-8 object-contain" />
            <span className="font-headline text-title-lg text-light-on-surface">Legit</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLocale}
              aria-label={isId ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface font-mono text-label-sm uppercase"
            >
              {locale}
            </button>
            <Link
              href="/profil"
              aria-label={isId ? "Profil" : "Profile"}
              className="h-10 w-10 overflow-hidden rounded-full border border-light-outline-variant bg-tunas-cream"
            >
              <img src="/images/tunas-avatar-small.webp" alt="" className="h-full w-full object-cover" />
            </Link>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
