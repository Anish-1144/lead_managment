"use client"

import { DEAL_STATUSES } from "@/lib/types"
import { cn } from "@/lib/utils"

type Props = {
  value: string
  onChange: (status: string) => void
  disabled?: boolean
}

const STATUS_STYLE: Record<string, string> = {
  New: "bg-slate-100 text-slate-700",
  "In Progress": "bg-sky-100 text-sky-800",
  Interested: "bg-[#d4ff00]/50 text-[#333]",
  "Not Interested": "bg-orange-100 text-orange-800",
  RNR: "bg-amber-100 text-amber-800",
  "Call Back Requested": "bg-violet-100 text-violet-800",
  "Closed Won": "bg-emerald-100 text-emerald-800",
  "Closed Lost": "bg-rose-100 text-rose-800",
}

export function StatusSelect({ value, onChange, disabled }: Props) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "max-w-[160px] cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5 text-xs font-medium outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-[#d4ff00]",
        STATUS_STYLE[value] || "bg-white text-[#333]"
      )}
    >
      {DEAL_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  )
}
