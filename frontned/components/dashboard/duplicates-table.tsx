"use client"

import { FileSpreadsheet } from "lucide-react"
import { cn } from "@/lib/utils"

export type DuplicateFlagRow = {
  _id: string
  matchType: string
  incoming?: {
    schoolName?: string
    category?: string
    phoneRaw?: string
    email?: string
  }
  leadId?: {
    _id: string
    schoolName?: string
    phoneRaw?: string
    phoneNormalized?: string
    email?: string
    category?: string
    city?: string
    contactPerson?: string
  } | null
}

type Props = {
  flags: DuplicateFlagRow[]
  loading?: boolean
  busyId?: string | null
  onDismiss: (flagId: string) => Promise<void> | void
}

const COLUMNS = [
  { key: "match", label: "Match", width: 100 },
  { key: "existingSchool", label: "Existing School", width: 200 },
  { key: "existingPhone", label: "Existing Phone", width: 130 },
  { key: "existingEmail", label: "Existing Email", width: 180 },
  { key: "incomingSchool", label: "Incoming School", width: 200 },
  { key: "incomingPhone", label: "Incoming Phone", width: 130 },
  { key: "incomingEmail", label: "Incoming Email", width: 180 },
  { key: "category", label: "Category", width: 120 },
  { key: "action", label: "Action", width: 140 },
] as const

function cell(text?: string | null) {
  const v = (text || "").trim()
  return v || "—"
}

export function DuplicatesTable({ flags, loading, busyId, onDismiss }: Props) {
  const tableWidth = COLUMNS.reduce((sum, c) => sum + c.width, 0)

  if (loading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center text-sm text-[#777]">
        Loading duplicates…
      </div>
    )
  }

  if (!flags.length) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#d4ff00]">
          <FileSpreadsheet className="size-6 text-[#111]" />
        </span>
        <div>
          <p className="text-base font-medium text-[#333]">No unresolved duplicates</p>
          <p className="mt-1 text-sm text-[#777]">
            Phone or email matches from imports will appear here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <table
        className="table-fixed border-collapse text-left"
        style={{ width: tableWidth, minWidth: tableWidth }}
      >
        <colgroup>
          {COLUMNS.map((col) => (
            <col key={col.key} style={{ width: col.width }} />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr className="bg-[#5b21b6] text-[11px] font-semibold uppercase tracking-wide text-white">
            {COLUMNS.map((col, i) => (
              <th
                key={col.key}
                style={{ width: col.width, maxWidth: col.width, minWidth: col.width }}
                className={cn(
                  "overflow-hidden text-ellipsis whitespace-nowrap border-r border-white/15 px-2.5 py-3 last:border-r-0",
                  i === 0 && "first:rounded-tl-xl",
                  i === COLUMNS.length - 1 && "last:rounded-tr-xl"
                )}
                title={col.label}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {flags.map((flag, index) => {
            const existing = flag.leadId
            const phone = existing?.phoneRaw || existing?.phoneNormalized
            const category = flag.incoming?.category || existing?.category

            return (
              <tr
                key={flag._id}
                className={
                  index % 2 === 0 ? "bg-white hover:bg-[#fafafa]" : "bg-[#f8f6fc] hover:bg-white"
                }
              >
                <td
                  style={{ width: COLUMNS[0].width }}
                  className="border-r border-black/5 px-2.5 py-2.5"
                >
                  <span className="inline-block rounded-full bg-[#d4ff00] px-2.5 py-1 text-xs font-semibold text-[#111]">
                    {flag.matchType}
                  </span>
                </td>
                <td
                  style={{ width: COLUMNS[1].width, maxWidth: COLUMNS[1].width }}
                  title={existing?.schoolName}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm font-medium text-[#111]"
                >
                  {cell(existing?.schoolName)}
                </td>
                <td
                  style={{ width: COLUMNS[2].width, maxWidth: COLUMNS[2].width }}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm text-[#444]"
                >
                  {cell(phone)}
                </td>
                <td
                  style={{ width: COLUMNS[3].width, maxWidth: COLUMNS[3].width }}
                  title={existing?.email}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm text-[#444]"
                >
                  {cell(existing?.email)}
                </td>
                <td
                  style={{ width: COLUMNS[4].width, maxWidth: COLUMNS[4].width }}
                  title={flag.incoming?.schoolName}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm font-medium text-[#111]"
                >
                  {cell(flag.incoming?.schoolName)}
                </td>
                <td
                  style={{ width: COLUMNS[5].width, maxWidth: COLUMNS[5].width }}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm text-[#444]"
                >
                  {cell(flag.incoming?.phoneRaw)}
                </td>
                <td
                  style={{ width: COLUMNS[6].width, maxWidth: COLUMNS[6].width }}
                  title={flag.incoming?.email}
                  className="overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm text-[#444]"
                >
                  {cell(flag.incoming?.email)}
                </td>
                <td
                  style={{ width: COLUMNS[7].width, maxWidth: COLUMNS[7].width }}
                  className="overflow-hidden border-r border-black/5 px-2.5 py-2.5"
                >
                  <span className="inline-block max-w-full truncate rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#444] ring-1 ring-black/5">
                    {cell(category)}
                  </span>
                </td>
                <td
                  style={{ width: COLUMNS[8].width }}
                  className="border-r border-black/5 px-2.5 py-2.5 last:border-r-0"
                >
                  <button
                    type="button"
                    disabled={busyId === flag._id}
                    onClick={() => onDismiss(flag._id)}
                    className="rounded-full bg-[#111] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#222] disabled:opacity-50"
                  >
                    {busyId === flag._id ? "Saving…" : "Dismiss"}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
