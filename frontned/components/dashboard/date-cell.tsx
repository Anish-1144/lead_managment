"use client"

import { useState } from "react"
import { CalendarIcon, Loader2 } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

function formatDate(value?: string | Date | null) {
  if (!value) return ""
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

function toDate(value?: string | null) {
  if (!value) return undefined
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d
}

type Props = {
  leadId: string
  value?: string
  width: number
  disabled?: boolean
  placeholder?: string
  onChange: (leadId: string, date: string | null) => Promise<void> | void
}

export function DateCell({
  leadId,
  value,
  width,
  disabled,
  placeholder = "Pick date",
  onChange,
}: Props) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const selected = toDate(value)
  const label = formatDate(value) || placeholder

  async function handleSelect(date: Date | undefined) {
    if (!date) return
    setSaving(true)
    try {
      // Store as ISO date at local noon to avoid timezone day-shift
      const local = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0)
      await onChange(leadId, local.toISOString())
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleClear() {
    setSaving(true)
    try {
      await onChange(leadId, null)
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <td
      style={{ width, maxWidth: width, minWidth: width }}
      className="border-r border-black/5 px-2.5 py-2.5"
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled || saving}
            title={formatDate(value) || undefined}
            className={cn(
              "inline-flex max-w-full items-center gap-1.5 rounded-lg px-1.5 py-1 text-left text-sm whitespace-nowrap transition",
              "hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4ff00]",
              "disabled:opacity-50",
              value ? "text-[#333]" : "text-[#999]"
            )}
          >
            {saving ? (
              <Loader2 className="size-3.5 shrink-0 animate-spin text-[#888]" />
            ) : (
              <CalendarIcon className="size-3.5 shrink-0 text-[#888]" />
            )}
            <span>{label}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto rounded-2xl border-black/10 bg-white p-3 shadow-xl"
        >
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            captionLayout="dropdown"
            initialFocus
          />
          <div className="mt-2 flex justify-end border-t border-black/5 pt-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={saving || !value}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-[#666] hover:bg-black/5 disabled:opacity-40"
            >
              Clear date
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </td>
  )
}
