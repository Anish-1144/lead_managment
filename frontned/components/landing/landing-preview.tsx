"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const STATUS_DATA = [
  { name: "New", value: 42, fill: "#94a3b8" },
  { name: "In Progress", value: 28, fill: "#64748b" },
  { name: "Interested", value: 18, fill: "#16a34a" },
  { name: "Try Again", value: 12, fill: "#d97706" },
  { name: "Closed", value: 9, fill: "#5b21b6" },
]

const TABLE_HEADERS = [
  "School",
  "Board",
  "City",
  "Date of Call",
  "Follow-up",
  "Status",
]

const TABLE_ROWS = [
  ["Delhi Public School", "CBSE", "Bangalore", "16 Aug 2025", "28 Aug 2025", "In Progress"],
  ["National High School", "ICSE", "Mysore", "14 Aug 2025", "26 Aug 2025", "Interested"],
  ["City Montessori", "State", "Chennai", "12 Aug 2025", "—", "New"],
]

export function LandingPreview() {
  return (
    <section id="preview" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">
            Dashboard preview
          </h2>
          <p className="mt-2 text-sm text-[#777] sm:text-base">
            Same UI your team uses after login — stats, charts, and the full leads table.
          </p>
        </div>
        <span className="rounded-full bg-[#d4ff00] px-3 py-1 text-xs font-semibold text-[#111]">
          Sample data
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-4 sm:p-5">
          <div className="mb-4 grid grid-cols-3 gap-3">
            <Metric label="Total leads" value="109" />
            <Metric label="Follow-ups today" value="6" />
            <Metric label="Overdue" value="3" accent />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#5b21b6] text-[10px] font-semibold uppercase tracking-wide text-white">
                  {TABLE_HEADERS.map((h) => (
                    <th key={h} className="border-r border-white/15 px-2.5 py-2.5 last:border-r-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((row, i) => (
                  <tr
                    key={row[0]}
                    className={i % 2 === 0 ? "bg-white" : "bg-[#f8f6fc]"}
                  >
                    {row.map((cell, j) => (
                      <td
                        key={`${row[0]}-${j}`}
                        className="border-r border-black/5 px-2.5 py-2.5 text-[#444] last:border-r-0"
                      >
                        {j === 5 ? (
                          <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-xs font-medium ring-1 ring-black/5">
                            {cell}
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex min-h-[240px] flex-1 flex-col rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5">
            <h3 className="text-base font-semibold text-[#111]">Deal status</h3>
            <p className="text-sm text-[#777]">Pipeline at a glance</p>
            <div className="mt-4 min-h-0 flex-1">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={STATUS_DATA} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#00000012" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#666", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#888", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      border: "1px solid rgba(0,0,0,0.08)",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 4, 4]} maxBarSize={36}>
                    {STATUS_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MiniCard label="Interested" value="18" highlight />
            <MiniCard label="Duplicates" value="2" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white px-3 py-3">
      <p className="text-[10px] text-[#777] sm:text-xs">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${accent ? "text-[#b45309]" : "text-[#111]"}`}>
        {value}
      </p>
    </div>
  )
}

function MiniCard({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-2xl bg-[#d4ff00] p-4"
          : "rounded-2xl border border-black/5 bg-white p-4"
      }
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-[#555]">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#111]">{value}</p>
    </div>
  )
}
