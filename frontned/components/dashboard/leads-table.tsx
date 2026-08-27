"use client"

import { useMemo, useState } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, FileSpreadsheet, Upload } from "lucide-react"
import type { Lead } from "@/lib/types"
import { StatusSelect } from "./status-select"
import { CommentsCell, getLatestComment } from "./comments-cell"
import { DateCell } from "./date-cell"
import { cn } from "@/lib/utils"

type Props = {
  leads: Lead[]
  loading?: boolean
  onStatusChange: (id: string, status: string) => Promise<void> | void
  onCommentUpdate?: (
    id: string,
    fields: { comment1?: string; comment2?: string; comment3?: string }
  ) => Promise<void> | void
  onDateOfCallChange?: (id: string, dateOfCall: string | null) => Promise<void> | void
  onFollowUpDateChange?: (id: string, followUpDate: string | null) => Promise<void> | void
  updatingId?: string | null
  onUploadClick?: () => void
  emptyTitle?: string
  emptyDescription?: string
}

const COLUMNS = [
  { key: "schoolName", label: "School Name", min: 72, max: 280, emptyMin: 56 },
  { key: "board", label: "Board", min: 64, max: 160, emptyMin: 48 },
  { key: "feesText", label: "Fees", min: 56, max: 120, emptyMin: 44 },
  { key: "city", label: "City", min: 64, max: 140, emptyMin: 44 },
  { key: "contactPerson", label: "Contact Person", min: 72, max: 160, emptyMin: 56 },
  { key: "designation", label: "Designation", min: 72, max: 140, emptyMin: 56 },
  { key: "phone", label: "Phone Number", min: 88, max: 130, emptyMin: 56 },
  { key: "email", label: "Email ID", min: 72, max: 200, emptyMin: 56 },
  { key: "dateOfCall", label: "Date of Call", min: 148, max: 160, emptyMin: 120 },
  { key: "actionTaken", label: "Action Taken", min: 72, max: 180, emptyMin: 56 },
  { key: "followUpDate", label: "Follow-up Date", min: 148, max: 160, emptyMin: 120 },
  { key: "comments", label: "Comments", min: 140, max: 260, emptyMin: 72 },
  { key: "dealStatus", label: "Deal Status", min: 140, max: 170, emptyMin: 120 },
  { key: "feeMax", label: "Fee Max Value", min: 72, max: 130, emptyMin: 56 },
  { key: "distance", label: "Dist. From JP Nagar", min: 72, max: 150, emptyMin: 56 },
  { key: "category", label: "Category", min: 88, max: 140, emptyMin: 64 },
] as const

type ColKey = (typeof COLUMNS)[number]["key"]
type SortDir = "asc" | "desc"

function formatDate(value?: string) {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

function display(value?: string | number | null) {
  if (value == null || value === "") return ""
  return String(value)
}

function getCellText(lead: Lead, key: ColKey): string {
  switch (key) {
    case "phone":
      return display(lead.phoneRaw || lead.phoneNormalized)
    case "dateOfCall":
      return formatDate(lead.dateOfCall)
    case "followUpDate":
      return formatDate(lead.followUpDate)
    case "feeMax":
      return lead.feeMax != null ? lead.feeMax.toLocaleString("en-IN") : ""
    case "dealStatus":
      return display(lead.dealStatus || "New")
    case "comments":
      return getLatestComment(lead.comment1, lead.comment2, lead.comment3)
    default:
      return display(lead[key as keyof Lead] as string | number | null | undefined)
  }
}

function parseNumberish(value?: string | number | null) {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (value == null || value === "") return null
  const cleaned = String(value).replace(/,/g, "")
  const match = cleaned.match(/-?\d+(\.\d+)?/)
  if (!match) return null
  const n = Number(match[0])
  return Number.isFinite(n) ? n : null
}

function getSortValue(lead: Lead, key: ColKey): string | number | null {
  switch (key) {
    case "feeMax":
      return lead.feeMax != null && Number.isFinite(lead.feeMax) ? lead.feeMax : null
    case "feesText": {
      const fromMax = lead.feeMax != null ? lead.feeMax : null
      if (fromMax != null) return fromMax
      return parseNumberish(lead.feesText)
    }
    case "distance":
      return parseNumberish(lead.distance)
    case "dateOfCall": {
      if (!lead.dateOfCall) return null
      const t = new Date(lead.dateOfCall).getTime()
      return Number.isNaN(t) ? null : t
    }
    case "followUpDate": {
      if (!lead.followUpDate) return null
      const t = new Date(lead.followUpDate).getTime()
      return Number.isNaN(t) ? null : t
    }
    case "phone":
      return (lead.phoneNormalized || lead.phoneRaw || "").toLowerCase()
    case "comments":
      return getLatestComment(lead.comment1, lead.comment2, lead.comment3).toLowerCase()
    case "dealStatus":
      return (lead.dealStatus || "New").toLowerCase()
    default: {
      const raw = lead[key as keyof Lead]
      if (raw == null || raw === "") return null
      return String(raw).toLowerCase()
    }
  }
}

function compareLeads(a: Lead, b: Lead, key: ColKey, dir: SortDir) {
  const av = getSortValue(a, key)
  const bv = getSortValue(b, key)
  const aEmpty = av == null || av === ""
  const bEmpty = bv == null || bv === ""

  if (aEmpty && bEmpty) return 0
  if (aEmpty) return 1
  if (bEmpty) return -1

  let cmp = 0
  if (typeof av === "number" && typeof bv === "number") {
    cmp = av - bv
  } else {
    cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: "base" })
  }
  return dir === "asc" ? cmp : -cmp
}

function measureTextWidth(text: string) {
  const len = text.trim().length
  if (!len) return 0
  return Math.ceil(len * 7.2 + 24)
}

function computeColumnWidths(leads: Lead[]) {
  return COLUMNS.map((col) => {
    let longest = measureTextWidth(col.label) + 18
    let hasAny = false

    for (const lead of leads) {
      const text = getCellText(lead, col.key)
      if (text.trim()) {
        hasAny = true
        longest = Math.max(longest, measureTextWidth(text))
      }
    }

    if (!hasAny) {
      return Math.min(col.emptyMin + 18, measureTextWidth(col.label) + 26)
    }

    const pad =
      col.key === "comments" ? 28 : col.key === "dateOfCall" || col.key === "followUpDate" ? 36 : 0
    return Math.min(col.max + 18, Math.max(col.min + 18, longest + pad))
  })
}

function TextCell({
  children,
  title,
  className,
  width,
}: {
  children: React.ReactNode
  title?: string
  className?: string
  width: number
}) {
  return (
    <td
      title={title || undefined}
      style={{ width, maxWidth: width, minWidth: width }}
      className={cn(
        "overflow-hidden text-ellipsis whitespace-nowrap border-r border-black/5 px-2.5 py-2.5 text-sm text-[#444] last:border-r-0",
        className
      )}
    >
      {children}
    </td>
  )
}

export function LeadsTable({
  leads,
  loading,
  onStatusChange,
  onCommentUpdate,
  onDateOfCallChange,
  onFollowUpDateChange,
  updatingId,
  onUploadClick,
  emptyTitle = "No leads yet",
  emptyDescription = "Upload your Excel tracker to get started.",
}: Props) {
  const [sortKey, setSortKey] = useState<ColKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>("asc")

  const widths = useMemo(() => computeColumnWidths(leads), [leads])
  const tableWidth = useMemo(() => widths.reduce((sum, w) => sum + w, 0), [widths])

  const sortedLeads = useMemo(() => {
    if (!sortKey) return leads
    return [...leads].sort((a, b) => compareLeads(a, b, sortKey, sortDir))
  }, [leads, sortKey, sortDir])

  function toggleSort(key: ColKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center text-sm text-[#777]">
        Loading leads…
      </div>
    )
  }

  if (!leads.length) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#d4ff00]">
          <FileSpreadsheet className="size-6 text-[#111]" />
        </span>
        <div>
          <p className="text-base font-medium text-[#333]">{emptyTitle}</p>
          <p className="mt-1 text-sm text-[#777]">{emptyDescription}</p>
        </div>
        {onUploadClick && (
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111] px-5 text-sm font-medium text-white hover:bg-[#222]"
          >
            <Upload className="size-4" />
            Upload Excel file
          </button>
        )}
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
          {widths.map((w, i) => (
            <col key={COLUMNS[i].key} style={{ width: w }} />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr className="bg-[#5b21b6] text-[11px] font-semibold uppercase tracking-wide text-white">
            {COLUMNS.map((col, i) => {
              const active = sortKey === col.key
              return (
                <th
                  key={col.key}
                  style={{ width: widths[i], maxWidth: widths[i], minWidth: widths[i] }}
                  className="border-r border-white/15 px-1.5 py-2 first:rounded-tl-xl last:rounded-tr-xl last:border-r-0"
                  title={`Sort by ${col.label}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className="flex w-full max-w-full items-center gap-1 rounded-md px-1 py-1 text-left hover:bg-white/10"
                  >
                    <span className="min-w-0 flex-1 truncate">{col.label}</span>
                    {active ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="size-3 shrink-0 opacity-90" />
                      ) : (
                        <ArrowDown className="size-3 shrink-0 opacity-90" />
                      )
                    ) : (
                      <ArrowUpDown className="size-3 shrink-0 opacity-40" />
                    )}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sortedLeads.map((lead, index) => (
            <tr
              key={lead._id}
              className={index % 2 === 0 ? "bg-white hover:bg-[#fafafa]" : "bg-[#f8f6fc] hover:bg-white"}
            >
              <TextCell width={widths[0]} title={getCellText(lead, "schoolName")} className="font-medium text-[#111]">
                {getCellText(lead, "schoolName") || "—"}
              </TextCell>
              <TextCell width={widths[1]} title={getCellText(lead, "board")}>
                {getCellText(lead, "board") || "—"}
              </TextCell>
              <TextCell width={widths[2]} title={getCellText(lead, "feesText")}>
                {getCellText(lead, "feesText") || "—"}
              </TextCell>
              <TextCell width={widths[3]} title={getCellText(lead, "city")}>
                {getCellText(lead, "city") || "—"}
              </TextCell>
              <TextCell width={widths[4]} title={getCellText(lead, "contactPerson")}>
                {getCellText(lead, "contactPerson") || "—"}
              </TextCell>
              <TextCell width={widths[5]} title={getCellText(lead, "designation")}>
                {getCellText(lead, "designation") || "—"}
              </TextCell>
              <TextCell width={widths[6]} title={getCellText(lead, "phone")}>
                {getCellText(lead, "phone") || "—"}
              </TextCell>
              <TextCell width={widths[7]} title={getCellText(lead, "email")}>
                {getCellText(lead, "email") || "—"}
              </TextCell>
              <DateCell
                leadId={lead._id}
                width={widths[8]}
                value={lead.dateOfCall}
                disabled={updatingId === lead._id || !onDateOfCallChange}
                onChange={async (id, dateOfCall) => {
                  if (onDateOfCallChange) await onDateOfCallChange(id, dateOfCall)
                }}
              />
              <TextCell width={widths[9]} title={getCellText(lead, "actionTaken")}>
                {getCellText(lead, "actionTaken") || "—"}
              </TextCell>
              <DateCell
                leadId={lead._id}
                width={widths[10]}
                value={lead.followUpDate}
                disabled={updatingId === lead._id || !onFollowUpDateChange}
                onChange={async (id, followUpDate) => {
                  if (onFollowUpDateChange) await onFollowUpDateChange(id, followUpDate)
                }}
              />

              <CommentsCell
                leadId={lead._id}
                width={widths[11]}
                comment1={lead.comment1}
                comment2={lead.comment2}
                comment3={lead.comment3}
                disabled={updatingId === lead._id || !onCommentUpdate}
                onAddComment={async (id, fields) => {
                  if (onCommentUpdate) await onCommentUpdate(id, fields)
                }}
              />

              <td
                style={{ width: widths[12], maxWidth: widths[12], minWidth: widths[12] }}
                className="overflow-hidden border-r border-black/5 px-2.5 py-2.5"
              >
                <StatusSelect
                  value={lead.dealStatus || "New"}
                  disabled={updatingId === lead._id}
                  onChange={(status) => onStatusChange(lead._id, status)}
                />
              </td>
              <TextCell width={widths[13]}>{getCellText(lead, "feeMax") || "—"}</TextCell>
              <TextCell width={widths[14]} title={getCellText(lead, "distance")}>
                {getCellText(lead, "distance") || "—"}
              </TextCell>
              <td
                style={{ width: widths[15], maxWidth: widths[15], minWidth: widths[15] }}
                className="overflow-hidden border-r border-black/5 px-2.5 py-2.5 last:border-r-0"
              >
                <span className="inline-block max-w-full truncate rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#444] ring-1 ring-black/5">
                  {getCellText(lead, "category") || "—"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
