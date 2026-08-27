"use client"

import type { Stats } from "@/lib/types"
import { cn } from "@/lib/utils"
import Link from "next/link"

type Props = {
  stats: Stats | null
  followupToday: number
  followupOverdue: number
  loading?: boolean
}

export function StatsOverview({ stats, followupToday, followupOverdue, loading }: Props) {
  const total = stats?.total ?? 0
  const duplicates = stats?.unresolvedDuplicates ?? 0
  const interested = stats?.byStatus?.Interested ?? 0
  const notInterested = stats?.byStatus?.["Not Interested"] ?? 0
  const tryAgain =
    (stats?.byStatus?.RNR ?? 0) + (stats?.byStatus?.["Call Back Requested"] ?? 0)

  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
      <div className="flex min-h-0 flex-col justify-between overflow-hidden rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          <Metric label="Total leads" value={loading ? "—" : String(total)} />
          <Metric label="Follow-ups today" value={loading ? "—" : String(followupToday)} />
          <Metric
            label="Overdue"
            value={loading ? "—" : String(followupOverdue)}
            accent={followupOverdue > 0}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 items-stretch gap-2 sm:mt-5">
          <StatusLink
            href="/dashboard/closed-leads?filter=Interested"
            label="Interested"
            value={loading ? "—" : String(interested)}
          />
          <StatusLink
            href="/dashboard/closed-leads?filter=Not%20Interested"
            label="Not Interested"
            value={loading ? "—" : String(notInterested)}
          />
          <StatusLink
            href="/dashboard/closed-leads?filter=try-again"
            label="Try Again"
            value={loading ? "—" : String(tryAgain)}
            highlight
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5 sm:p-6">
        <div className="shrink-0">
          <p className="text-sm text-[#666]">Needs attention</p>
          <p className="mt-0.5 text-3xl font-semibold tracking-tight text-[#111] sm:text-4xl">
            {loading ? "—" : duplicates}
          </p>
          <p className="mt-0.5 text-sm text-[#666]">Unresolved duplicates</p>
        </div>

        <div className="mt-auto grid grid-cols-3 items-stretch gap-2 pt-4">
          <MiniCard label="Interested" value={interested} href="/dashboard/closed-leads?filter=Interested" />
          <MiniCard
            label="Not Interested"
            value={notInterested}
            href="/dashboard/closed-leads?filter=Not%20Interested"
            highlight
          />
          <MiniCard label="Try Again" value={tryAgain} href="/dashboard/closed-leads?filter=try-again" />
        </div>

        <Link
          href="/dashboard/duplicates"
          className="mt-3 inline-flex h-10 w-full shrink-0 items-center justify-center rounded-full bg-[#111] text-sm font-medium text-white transition hover:bg-[#222]"
        >
          Review duplicates
        </Link>
      </div>
    </div>
  )
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div>
      <p className="text-xs text-[#777] sm:text-sm">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-semibold tracking-tight sm:text-3xl",
          accent ? "text-[#b45309]" : "text-[#111]"
        )}
      >
        {value}
      </p>
    </div>
  )
}

function StatusLink({
  href,
  label,
  value,
  highlight,
}: {
  href: string
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-[72px] flex-col justify-between rounded-2xl border border-black/5 px-3 py-2.5 transition hover:scale-[1.01]",
        highlight ? "bg-[#d4ff00]" : "bg-white"
      )}
    >
      <p className="truncate text-[10px] font-medium uppercase tracking-wide text-[#555] leading-none">
        {label}
      </p>
      <p className="text-xl font-semibold leading-none text-[#111]">{value}</p>
    </Link>
  )
}

function MiniCard({
  label,
  value,
  highlight,
  href,
}: {
  label: string
  value: number
  highlight?: boolean
  href: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-[68px] flex-col justify-between rounded-2xl border border-black/5 px-2.5 py-2 transition hover:opacity-90",
        highlight ? "bg-[#d4ff00]" : "bg-white"
      )}
    >
      <p className="truncate text-[10px] font-medium uppercase tracking-wide text-[#555] leading-none">
        {label}
      </p>
      <p className="text-lg font-semibold leading-none text-[#111]">{value}</p>
    </Link>
  )
}
