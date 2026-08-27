"use client"

import { useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { Stats } from "@/lib/types"

type Props = {
  stats: Stats | null
  followupToday: number
  followupOverdue: number
  followupUpcoming: number
  loading?: boolean
}

const STATUS_ORDER = [
  "New",
  "In Progress",
  "Interested",
  "Not Interested",
  "RNR",
  "Call Back Requested",
  "Closed Won",
  "Closed Lost",
]

const STATUS_COLORS: Record<string, string> = {
  New: "#94a3b8",
  "In Progress": "#64748b",
  Interested: "#16a34a",
  "Not Interested": "#e11d48",
  RNR: "#d97706",
  "Call Back Requested": "#ca8a04",
  "Closed Won": "#059669",
  "Closed Lost": "#be123c",
}

const CATEGORY_COLORS = ["#111111", "#5b21b6", "#d4ff00", "#64748b", "#0ea5e9", "#f97316", "#a855f7"]

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-[320px] flex-col rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#111]">{title}</h2>
        <p className="text-sm text-[#777]">{subtitle}</p>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-[220px] items-center justify-center rounded-2xl bg-white/70 text-sm text-[#888]">
      {label}
    </div>
  )
}

export function DashboardCharts({
  stats,
  followupToday,
  followupOverdue,
  followupUpcoming,
  loading,
}: Props) {
  const statusData = useMemo(() => {
    const byStatus = stats?.byStatus || {}
    const known = STATUS_ORDER.filter((s) => (byStatus[s] ?? 0) > 0).map((name) => ({
      name,
      value: byStatus[name] || 0,
      fill: STATUS_COLORS[name] || "#888",
    }))
    const extras = Object.entries(byStatus)
      .filter(([name, value]) => !STATUS_ORDER.includes(name) && value > 0)
      .map(([name, value]) => ({
        name,
        value,
        fill: "#888888",
      }))
    return [...known, ...extras]
  }, [stats])

  const categoryData = useMemo(() => {
    const byCategory = stats?.byCategory || {}
    return Object.entries(byCategory)
      .filter(([, value]) => value > 0)
      .map(([name, value], i) => ({
        name: name || "Unknown",
        value,
        fill: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)
  }, [stats])

  const followupData = useMemo(
    () => [
      { name: "Today", value: followupToday, fill: "#111111" },
      { name: "Overdue", value: followupOverdue, fill: "#ea580c" },
      { name: "Upcoming", value: followupUpcoming, fill: "#5b21b6" },
    ],
    [followupToday, followupOverdue, followupUpcoming]
  )

  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-black/5 bg-[#f3f4f6] text-sm text-[#888]"
          >
            Loading chart…
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Deal status" subtitle="How leads are distributed across statuses">
        {statusData.length === 0 ? (
          <EmptyChart label="No status data yet" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData} margin={{ top: 8, right: 8, left: -12, bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00000012" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#666", fontSize: 11 }}
                interval={0}
                angle={-28}
                textAnchor="end"
                height={60}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#888", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#00000008" }}
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid rgba(0,0,0,0.08)",
                  background: "#fff",
                  fontSize: 13,
                }}
              />
              <Bar dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={42}>
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="By category" subtitle="Lead count across fee / custom categories">
        {categoryData.length === 0 ? (
          <EmptyChart label="No category data yet" />
        ) : (
          <div className="flex h-full min-h-[220px] flex-col gap-4 sm:flex-row sm:items-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 16,
                    border: "1px solid rgba(0,0,0,0.08)",
                    background: "#fff",
                    fontSize: 13,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <ul className="flex w-full flex-col gap-2 sm:max-w-[180px]">
              {categoryData.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-[#444]">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: item.fill }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-semibold text-[#111]">{item.value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </ChartCard>

      <ChartCard title="Follow-ups" subtitle="Today, overdue, and upcoming reminders">
        {followupData.every((d) => d.value === 0) ? (
          <EmptyChart label="No follow-ups scheduled" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={followupData} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00000012" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#666", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#888", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#00000008" }}
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid rgba(0,0,0,0.08)",
                  background: "#fff",
                  fontSize: 13,
                }}
              />
              <Bar dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={56}>
                {followupData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Pipeline snapshot" subtitle="Key totals at a glance">
        <div className="grid h-full min-h-[220px] grid-cols-2 gap-3 content-center">
          <Snapshot label="Total leads" value={stats?.total ?? 0} />
          <Snapshot label="Duplicates" value={stats?.unresolvedDuplicates ?? 0} accent />
          <Snapshot
            label="Interested"
            value={stats?.byStatus?.Interested ?? 0}
            tone="good"
          />
          <Snapshot
            label="Try again"
            value={
              (stats?.byStatus?.RNR ?? 0) + (stats?.byStatus?.["Call Back Requested"] ?? 0)
            }
          />
        </div>
      </ChartCard>
    </div>
  )
}

function Snapshot({
  label,
  value,
  accent,
  tone,
}: {
  label: string
  value: number
  accent?: boolean
  tone?: "good"
}) {
  return (
    <div
      className={
        accent
          ? "rounded-2xl bg-[#111] p-4 text-white"
          : tone === "good"
            ? "rounded-2xl bg-[#d4ff00] p-4 text-[#111]"
            : "rounded-2xl border border-black/5 bg-white p-4"
      }
    >
      <p className={`text-xs uppercase tracking-wide ${accent ? "text-white/70" : "text-[#666]"}`}>
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  )
}
