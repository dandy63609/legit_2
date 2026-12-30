"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_RESULT } from "@/data/sampleResult";
import { TREE_MAP } from "@/data/trees";
import { Reveal } from "@/components/motion/Reveal";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getDaysLeft } from "@/lib/opportunities";
import { isOnPath } from "@/lib/topThree";
import type { BilingualText, Locale } from "@/types/legit";

const TREE = TREE_MAP[SAMPLE_RESULT.primaryTreeId];

const TABS: { id: string; icon: IconName; pro?: boolean; title: BilingualText; body: BilingualText }[] = [
  {
    id: "peluang",
    icon: "workspace_premium",
    title: { id: "Peluang yang sejalur", en: "Opportunities on your path" },
    body: {
      id: "Lomba, sertifikasi, dan event yang sejalur dengan tiga profesimu tampil lebih dulu.",
      en: "Competitions, certifications, and events that suit your three professions come first.",
    },
  },
  {
    id: "target",
    icon: "checklist",
    title: { id: "Target dan tenggat", en: "Goals and deadlines" },
    body: {
      id: "Simpan peluang ke daftar target, lalu centang berkasnya satu per satu.",
      en: "Save an opportunity to your goals, then tick off what it needs.",
    },
  },
  {
    id: "kurikulum",
    icon: "menu_book",
    pro: true,
    title: { id: "Kurikulum pribadi", en: "Personal curriculum" },
    body: {
      id: "Empat fase belajar untuk profesi terdekatmu, dari dasar sampai siap magang.",
      en: "Four learning phases for your closest profession, from basics to internship-ready.",
    },
  },
  {
    id: "tunas",
    icon: "chat",
    pro: true,
    title: { id: "Tanya Tunas", en: "Ask Tunas" },
    body: {
      id: "Chatbot AI yang sudah tahu hasilmu, untuk pertanyaan karier dan kuliah hukum.",
      en: "An AI chatbot that knows your result, for questions about law school and careers.",
    },
  },
];

const PANEL_ROW =
  "flex items-center gap-3 rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 text-body-sm text-light-on-surface";

function Preview({ tab, locale }: { tab: string; locale: Locale }) {
  const { opportunities, todayDate } = useApp();
  const isId = locale === "id";

  if (tab === "peluang") {
    const open = opportunities
      .filter((o) => !o.isArchived && (!todayDate || o.deadline >= todayDate))
      .map((o) => ({ ...o, onPath: isOnPath(o, SAMPLE_RESULT) }))
      .sort((a, b) => Number(b.onPath) - Number(a.onPath) || a.deadline.localeCompare(b.deadline))
      .slice(0, 3);
    return (
      <ul className="flex flex-col gap-2.5">
        {open.map((o) => (
          <li key={o.id} className={`${PANEL_ROW} justify-between`}>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="line-clamp-2 text-label-lg">{o.title[locale]}</span>
              <span className="text-label-sm text-light-on-surface-variant">
                {o.onPath
                  ? isId
                    ? "Sejalur denganmu"
                    : "On your path"
                  : isId
                    ? "Jalur lain"
                    : "Another path"}
              </span>
            </span>
            {todayDate && (
              <span className="shrink-0 font-mono text-label-sm text-light-secondary tabular-nums">
                {getDaysLeft(o.deadline, todayDate)} {isId ? "hari" : "days"}
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  }

  if (tab === "target") {
    const goals = [
      { done: true, id: "Baca panduan pendaftaran", en: "Read the registration guide" },
      { done: true, id: "Minta surat aktif kuliah", en: "Request an enrolment letter" },
      { done: false, id: "Rapikan contoh tulisan hukum", en: "Polish a legal writing sample" },
      { done: false, id: "Kirim berkas sebelum tenggat", en: "Submit before the deadline" },
    ];
    return (
      <ul className="flex flex-col gap-2.5">
        {goals.map((g) => (
          <li key={g.id} className={PANEL_ROW}>
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border ${
                g.done ? "border-light-primary bg-light-primary text-white" : "border-light-outline"
              }`}
            >
              {g.done && <Icon name="check" size={13} />}
            </span>
            <span className={g.done ? "text-light-on-surface-variant line-through" : ""}>{g[locale]}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (tab === "kurikulum") {
    const phases = isId
      ? ["Kenali dasarnya", "Latih keterampilannya", "Bangun portofolio", "Siap magang"]
      : ["Learn the basics", "Practise the skills", "Build a portfolio", "Internship-ready"];
    return (
      <ol className="flex flex-col gap-2.5">
        {phases.map((phase, i) => (
          <li key={phase} className={PANEL_ROW}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-surface-variant font-mono text-label-sm text-light-primary">
              {i + 1}
            </span>
            <span className="flex flex-col">
              <span className="text-label-lg">{phase}</span>
              {TREE.careTips[locale][i] && (
                <span className="text-light-on-surface-variant">{TREE.careTips[locale][i]}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="flex flex-col gap-3 text-body-sm">
      <p className="max-w-[85%] self-end rounded-lg bg-light-primary px-4 py-3 text-light-on-primary">
        {isId ? "Apa yang bisa kumulai semester ini?" : "What can I start this semester?"}
      </p>
      <div className="flex items-end gap-2">
        <img src="/images/tunas-avatar-small.webp" alt="" className="h-9 w-9 rounded-full bg-tunas-cream" />
        <p className="max-w-[85%] rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3 text-light-on-surface">
          {isId
            ? `Hasilmu dekat dengan ${TREE.profession.id.toLowerCase()}. Mulai dari yang kecil: ${TREE.careTips.id[0].toLowerCase()}.`
            : `Your result is close to ${TREE.profession.en.toLowerCase()}. Start small: ${TREE.careTips.en[0].toLowerCase()}.`}
        </p>
      </div>
    </div>
  );
}

export function FeatureTabsSection() {
  const { locale } = useApp();
  const isId = locale === "id";
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // Tabs advance by themselves until the visitor picks one
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="fitur"
      className="scroll-mt-16 border-t border-light-outline-variant/60 bg-light-surface-container-low py-16 lg:py-24"
    >
      <div className="group/tabs mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:px-6">
        <Reveal className="flex max-w-2xl flex-col gap-3">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface text-balance lg:text-display-md">
            {isId
              ? "Setelah hasilnya keluar, kamu punya arah"
              : "Once you have a result, you have a direction"}
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            {isId
              ? "Pilih satu untuk melihat contoh tampilannya."
              : "Pick one to see an example of how it looks."}
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <Reveal className="flex flex-col gap-3">
            {TABS.map((tab, i) => {
              const open = i === active;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={open}
                  onClick={() => {
                    setActive(i);
                    setAuto(false);
                  }}
                  className={`relative flex cursor-pointer items-start gap-4 overflow-hidden rounded-lg border bg-light-surface p-4 text-left transition-colors duration-120 sm:p-5 ${
                    open ? "border-light-primary" : "border-light-outline-variant hover:border-light-outline"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition-colors duration-120 ${
                      open
                        ? "bg-light-primary text-light-on-primary"
                        : "bg-light-surface-variant text-light-primary"
                    }`}
                  >
                    <Icon name={tab.icon} size={20} />
                  </span>
                  <span className="flex min-h-10 flex-col justify-center gap-1">
                    <span className="flex flex-wrap items-center gap-2 text-title-md text-light-on-surface">
                      {tab.title[locale]}
                      {tab.pro && (
                        <span className="rounded-full bg-tunas-cream px-2 py-0.5 text-label-sm text-light-tertiary">
                          Pro
                        </span>
                      )}
                    </span>
                    <span className="text-body-sm text-light-on-surface-variant">{tab.body[locale]}</span>
                  </span>
                  {open && auto && visible && (
                    <span
                      aria-hidden="true"
                      onAnimationEnd={() => setActive((active + 1) % TABS.length)}
                      className="legit-tab-progress absolute inset-x-0 bottom-0 h-1 origin-left bg-light-primary group-hover/tabs:[animation-play-state:paused]"
                    />
                  )}
                </button>
              );
            })}
          </Reveal>

          <Reveal
            from="scale"
            delay={0.1}
            className="relative flex min-h-[500px] items-center overflow-hidden rounded-xl bg-light-primary p-5 sm:p-10"
          >
            <div className="mx-auto w-full max-w-lg rounded-lg border border-white/20 bg-light-surface-container-low p-5 shadow-[var(--shadow-botanical)] sm:p-6">
              <p className="mb-4 flex items-center justify-between gap-3 text-title-md text-light-on-surface">
                {TABS[active].title[locale]}
                <span className="text-label-sm text-light-on-surface-variant">
                  {isId ? "Contoh" : "Example"}
                </span>
              </p>
              <div key={active} className="legit-stagger">
                <Preview tab={TABS[active].id} locale={locale} />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
