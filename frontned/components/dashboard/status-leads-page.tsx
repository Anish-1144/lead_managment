"use client"

import { useCallback, useEffect, useState } from "react"
import { api } from "@/lib/api"
import type { Lead } from "@/lib/types"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { cn } from "@/lib/utils"

type FilterOption = {
  key: string
  label: string
  /** API dealStatus value(s). Empty / "all" handled by statuses list */
  statuses: string[]
}

type Props = {
  title: string
  description: string
  /** Primary statuses that belong on this page */
  statuses: string[]
  filters?: FilterOption[]
}

export function StatusLeadsPage({ title, description, statuses, filters }: Props) {
  const [filterKey, setFilterKey] = useState(filters?.[0]?.key || "all")
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const activeStatuses =
      filters?.find((f) => f.key === filterKey)?.statuses || statuses

    setLoading(true)
    try {
      const results = await Promise.all(
        activeStatuses.map((status) => api.getLeads({ status, limit: 200 }))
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
  }, [filterKey, filters, statuses])

  useEffect(() => {
    load()
  }, [load])

  async function handleStatusChange(id: string, status: string) {
    const activeStatuses =
      filters?.find((f) => f.key === filterKey)?.statuses || statuses

    setUpdatingId(id)
    try {
      await api.updateStatus(id, status)
      if (!statuses.includes(status)) {
        setLeads((prev) => prev.filter((l) => l._id !== id))
      } else if (activeStatuses.length === 1 && status !== activeStatuses[0]) {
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
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">{title}</h1>
        <p className="text-sm text-[#777]">
          {description} — {leads.length} in view
        </p>
      </div>

      {filters && filters.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilterKey(f.key)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium",
                filterKey === f.key
                  ? "bg-[#d4ff00] text-[#111]"
                  : "border border-black/5 bg-white/80 text-[#555]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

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
