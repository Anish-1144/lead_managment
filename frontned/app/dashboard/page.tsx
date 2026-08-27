"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Upload } from "lucide-react";
import { api } from "@/lib/api";
import type { Stats } from "@/lib/types";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { useUploadModal } from "@/components/dashboard/upload-modal-context";

export default function DashboardPage() {
  const { openUploadModal } = useUploadModal();
  const [stats, setStats] = useState<Stats | null>(null);
  const [followupToday, setFollowupToday] = useState(0);
  const [followupOverdue, setFollowupOverdue] = useState(0);
  const [followupUpcoming, setFollowupUpcoming] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const [s, today, overdue, upcoming] = await Promise.all([
        api.getStats(),
        api.getFollowups("today"),
        api.getFollowups("overdue"),
        api.getFollowups("upcoming"),
      ]);
      setStats(s);
      setFollowupToday(today.count);
      setFollowupOverdue(overdue.count);
      setFollowupUpcoming(upcoming.count);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const refresh = () => loadStats();
    window.addEventListener("leads-imported", refresh);
    return () => window.removeEventListener("leads-imported", refresh);
  }, [loadStats]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-sm text-[#777]">
            Overview of your school leads pipeline
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openUploadModal}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-black/8 bg-white/90 px-4 text-sm font-medium text-[#222] hover:bg-white"
          >
            <Upload className="size-4" />
            Import Excel
          </button>
          <Link
            href="/dashboard/leads"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#222]"
          >
            View leads
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <section className="min-h-[220px]">
        <StatsOverview
          stats={stats}
          followupToday={followupToday}
          followupOverdue={followupOverdue}
          loading={loadingStats}
        />
      </section>

      <section>
        <DashboardCharts
          stats={stats}
          followupToday={followupToday}
          followupOverdue={followupOverdue}
          followupUpcoming={followupUpcoming}
          loading={loadingStats}
        />
      </section>
    </div>
  );
}
