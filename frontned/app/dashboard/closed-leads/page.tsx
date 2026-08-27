"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { api } from "@/lib/api"
import type { Lead } from "@/lib/types"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { cn } from "@/lib/utils"

const FILTERS = [
  { key: "all-closed", label: "All closed", statuses: ["Closed Won", "Closed Lost"] },
  { key: "Interested", label: "Interested", statuses: ["Interested"] },
  { key: "Not Interested", label: "Not Interested", statuses: ["Not Interested"] },
  { key: "try-again", label: "Try Again", statuses: ["RNR", "Call Back Requested"] },
] as const

type FilterKey = (typeof FILTERS)[number]["key"]

function resolveFilterKey(raw: string | null): FilterKey {
  if (!raw) return "all-closed"
  // Old Closed Won / Closed Lost filter links → All closed
  if (raw === "Closed Won" || raw === "Closed Lost") return "all-closed"
  const match = FILTERS.find(
    (f) => f.key === raw || f.label === raw || f.statuses.includes(raw as never)
  )
  return match?.key ?? "all-closed"
}

function ClosedLeadsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initial = resolveFilterKey(searchParams.get("filter"))

  const [filter, setFilter] = useState<FilterKey>(initial)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const active = useMemo(
    () => FILTERS.find((f) => f.key === filter) || FILTERS[0],
    [filter]
  )

  useEffect(() => {
    setFilter(resolveFilterKey(searchParams.get("filter")))
  }, [searchParams])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const results = await Promise.all(
        active.statuses.map((status) => api.getLeads({ status, limit: 200 }))
      )
      const merged = results
        .flatMap((r) => r.leads)
        .sort((a, b) => {
          const da = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
          const db = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
          return db - da
        })
      setLeads(merged)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [active])

  useEffect(() => {
    load()
  }, [load])

  function selectFilter(key: FilterKey) {
    setFilter(key)
    router.replace(`/dashboard/closed-leads?filter=${encodeURIComponent(key)}`)
  }

  async function handleStatusChange(id: string, status: string) {
    setUpdatingId(id)
    try {
      await api.updateStatus(id, status)
      if (!active.statuses.includes(status)) {
        setLeads((prev) => prev.filter((l) => l._id !== id))
      } else {
        await load()
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed")
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleCommentUpdate(
    id: string,
    fields: { comment1?: string; comment2?: string; comment3?: string }
  ) {
    setUpdatingId(id)
    try {
      const updated = await api.updateLead(id, fields)
      setLeads((prev) => prev.map((l) => (l._id === id ? updated : l)))
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add comment")
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleDateOfCallChange(id: string, dateOfCall: string | null) {
    setUpdatingId(id)
    try {
      const updated = await api.updateLead(id, { dateOfCall })
      setLeads((prev) =>
        prev.map((l) =>
          l._id === id ? { ...updated, dateOfCall: dateOfCall || undefined } : l
        )
      )
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update date")
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleFollowUpDateChange(id: string, followUpDate: string | null) {
    setUpdatingId(id)
    try {
      const updated = await api.updateLead(id, { followUpDate })
      setLeads((prev) =>
        prev.map((l) =>
          l._id === id ? { ...updated, followUpDate: followUpDate || undefined } : l
        )
      )
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update date")
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">
          Closed Leads
        </h1>
        <p className="text-sm text-[#777]">
          {active.label} — {leads.length} in view
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => selectFilter(f.key)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              filter === f.key
                ? "bg-[#d4ff00] text-[#111]"
                : "border border-black/5 bg-white/80 text-[#555]"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section className="rounded-[28px] border border-black/5 bg-[#f3f4f6]">
        <div className="p-2 sm:p-3">
          <LeadsTable
            leads={leads}
            loading={loading}
            updatingId={updatingId}
            onStatusChange={handleStatusChange}
            onCommentUpdate={handleCommentUpdate}
            onDateOfCallChange={handleDateOfCallChange}
            onFollowUpDateChange={handleFollowUpDateChange}
          />
        </div>
      </section>
    </div>
  )
}

export default function ClosedLeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[200px] items-center justify-center text-sm text-[#777]">
          Loading…
        </div>
      }
    >
      <ClosedLeadsContent />
    </Suspense>
  )
}
