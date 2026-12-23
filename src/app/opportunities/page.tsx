"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OpportunitiesDirectory } from "@/components/dashboard/OpportunitiesDirectory";
import { Icon } from "@/components/ui/Icon";
import { useApp } from "@/context/AppContext";
import { PARENT_CLUSTER_ORDER } from "@/data/trees";
import type { TrackId } from "@/types/legit";

function OpportunitiesPageInner() {
  const searchParams = useSearchParams();
  const { locale } = useApp();
  const isId = locale === "id";

  const clusterParam = searchParams.get("cluster");
  const initialCluster: TrackId | "all" =
    clusterParam &&
    (PARENT_CLUSTER_ORDER as readonly string[]).includes(clusterParam)
      ? (clusterParam as TrackId)
      : "all";

  return (
    <div className="legit-route-enter flex min-h-screen flex-col bg-light-surface">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-24 md:pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-variant px-3.5 py-1 font-mono text-xs font-medium text-light-primary">
            <Icon name="workspace_premium" size={14} />
            {isId ? "Direktori Peluang Hukum Indonesia" : "Indonesian Legal Opportunities"}
          </span>
          <h1 className="mt-3 font-display text-[36px] font-semibold leading-tight text-light-on-surface sm:text-[44px]">
            {isId
              ? "Lomba, sertifikasi & event hukum terkurasi"
              : "Curated legal competitions, certifications & events"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant sm:text-base">
            {isId
              ? "Dikumpulkan rapi dari penyelenggara resmi kampus, organisasi advokat, dan lembaga hukum Indonesia—filter langsung berdasarkan kluster kariermu."
              : "Collected from official law faculties, bar associations, and legal institutions across Indonesia—filter directly by your career cluster."}
          </p>
        </div>

        <OpportunitiesDirectory initialCluster={initialCluster} />
      </main>

      <Footer />
    </div>
  );
}

export default function OpportunitiesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-light-surface text-sm text-light-on-surface-variant">
          Memuat...
        </div>
      }
    >
      <OpportunitiesPageInner />
    </Suspense>
  );
}
