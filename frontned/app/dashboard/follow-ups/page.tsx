"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { api } from "@/lib/api"
import type { Lead } from "@/lib/types"
import { DEFAULT_CATEGORIES } from "@/lib/types"
import { CategoryTabs, type CategoryItem } from "@/components/dashboard/category-tabs"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { cn } from "@/lib/utils"

const RANGES = [
  { key: "today", label: "Today" },
  { key: "overdue", label: "Overdue" },
  { key: "upcoming", label: "Upcoming" },
] as const

const FALLBACK_CATEGORIES: CategoryItem[] = DEFAULT_CATEGORIES.map((name, i) => ({
  id: `fallback-${i}`,
  name,
  isDefault: true,
}))

export default function FollowUpsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("today")
  const [category, setCategory] = useState("All")
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getCategories()
      setCategories(data.categories)
    } catch (err) {
      console.error(err)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api
      .getFollowups(range)
      .then((data) => {
        if (!cancelled) setLeads(data.leads)
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [range])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const lead of leads) {
      const key = lead.category || "Uncategorized"
      counts[key] = (counts[key] || 0) + 1
    }
    return counts
  }, [leads])

  const visibleLeads = useMemo(() => {
    if (category === "All") return leads
    return leads.filter((l) => (l.category || "Uncategorized") === category)
  }, [leads, category])

  function patchLead(id: string, next: Lead) {
    setLeads((prev) => prev.map((l) => (l._id === id ? next : l)))
  }

  async function handleStatusChange(id: string, status: string) {
    setUpdatingId(id)
    try {
      const updated = await api.updateStatus(id, status)
      patchLead(id, updated)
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
      patchLead(id, updated)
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
      patchLead(id, { ...updated, dateOfCall: dateOfCall || undefined })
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
      // If follow-up date cleared or moved out of this range view, drop from list
      if (!followUpDate) {
        setLeads((prev) => prev.filter((l) => l._id !== id))
      } else {
        patchLead(id, { ...updated, followUpDate })
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update date")
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  const rangeLabel = RANGES.find((r) => r.key === range)?.label.toLowerCase() || range

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Follow-ups</h1>
        <p className="text-sm text-[#777]">
          Live view from follow-up dates — {visibleLeads.length} in view
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => {
              setRange(r.key)
              setCategory("All")
            }}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              range === r.key
                ? "bg-[#d4ff00] text-[#111]"
                : "border border-black/5 bg-white/80 text-[#555]"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      <section className="rounded-[28px] border border-black/5 bg-[#f3f4f6]">
        <div className="sticky top-[76px] z-20 border-b border-black/5 bg-[#f3f4f6]/95 px-4 py-3 backdrop-blur sm:px-5">
          <CategoryTabs
            categories={categories}
            value={category}
            onChange={setCategory}
            counts={categoryCounts}
            onCategoryCreated={(cat) => {
              setCategories((prev) =>
                prev.some((c) => c.name === cat.name) ? prev : [...prev, cat]
              )
              setCategory(cat.name)
            }}
            onCategoryDeleted={(cat) => {
              setCategories((prev) => prev.filter((c) => c.id !== cat.id && c.name !== cat.name))
              setLeads((prev) =>
                prev.map((l) =>
                  l.category === cat.name ? { ...l, category: undefined } : l
                )
              )
            }}
          />
        </div>

        <div className="p-2 sm:p-3">
          <LeadsTable
            leads={visibleLeads}
            loading={loading}
            updatingId={updatingId}
            onStatusChange={handleStatusChange}
            onCommentUpdate={handleCommentUpdate}
            onDateOfCallChange={handleDateOfCallChange}
            onFollowUpDateChange={handleFollowUpDateChange}
            emptyTitle={
              category === "All"
                ? `No ${rangeLabel} follow-ups`
                : `No ${rangeLabel} follow-ups in ${category}`
            }
            emptyDescription="Leads with matching follow-up dates will show up here."
          />
        </div>
      </section>
    </div>
  )
}
