"use client"

import { useCallback, useEffect, useState } from "react"
import { Search, Upload } from "lucide-react"
import { api } from "@/lib/api"
import type { Lead, Stats } from "@/lib/types"
import { DEFAULT_CATEGORIES } from "@/lib/types"
import { CategoryTabs, type CategoryItem } from "@/components/dashboard/category-tabs"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { useUploadModal } from "@/components/dashboard/upload-modal-context"

const FALLBACK_CATEGORIES: CategoryItem[] = DEFAULT_CATEGORIES.map((name, i) => ({
  id: `fallback-${i}`,
  name,
  isDefault: true,
}))

export default function LeadsPage() {
  const { openUploadModal } = useUploadModal()
  const [stats, setStats] = useState<Stats | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES)
  const [category, setCategory] = useState<string>("All")
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingLeads, setLoadingLeads] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getCategories()
      setCategories(data.categories)
    } catch (err) {
      console.error(err)
    }
  }, [])

  const loadStats = useCallback(async () => {
    setLoadingStats(true)
    try {
      const s = await api.getStats()
      setStats(s)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingStats(false)
    }
  }, [])

  const loadLeads = useCallback(async () => {
    setLoadingLeads(true)
    try {
      const data = await api.getLeads({
        category: category === "All" ? undefined : category,
        search: search || undefined,
        limit: 200,
      })
      setLeads(data.leads)
      setTotal(data.pagination.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingLeads(false)
    }
  }, [category, search])

  useEffect(() => {
    loadCategories()
    loadStats()
  }, [loadCategories, loadStats])

  useEffect(() => {
    loadLeads()
  }, [loadLeads])

  useEffect(() => {
    const refresh = () => {
      loadLeads()
      loadStats()
      loadCategories()
    }
    window.addEventListener("leads-imported", refresh)
    return () => window.removeEventListener("leads-imported", refresh)
  }, [loadLeads, loadStats, loadCategories])

  async function handleStatusChange(id: string, status: string) {
    setUpdatingId(id)
    try {
      const updated = await api.updateStatus(id, status)
      setLeads((prev) => prev.map((l) => (l._id === id ? updated : l)))
      loadStats()
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : "Failed to update status")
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
      console.error(err)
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
      console.error(err)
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
      console.error(err)
      alert(err instanceof Error ? err.message : "Failed to update date")
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Leads</h1>
          <p className="text-sm text-[#777]">
            {loadingStats ? "…" : total} schools in view
          </p>
        </div>
        <button
          type="button"
          onClick={openUploadModal}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-black/8 bg-white/90 px-4 text-sm font-medium text-[#222] hover:bg-white"
        >
          <Upload className="size-4" />
          Import Excel
        </button>
      </div>

      <section className="rounded-[28px] border border-black/5 bg-[#f3f4f6]">
        <div className="sticky top-[76px] z-20 flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-[#f3f4f6]/95 px-4 py-3 backdrop-blur sm:px-5">
          <CategoryTabs
            categories={categories}
            value={category}
            onChange={setCategory}
            counts={stats?.byCategory}
            onCategoryCreated={(cat) => {
              setCategories((prev) =>
                prev.some((c) => c.name === cat.name) ? prev : [...prev, cat]
              )
              loadStats()
            }}
            onCategoryDeleted={(cat) => {
              setCategories((prev) => prev.filter((c) => c.id !== cat.id && c.name !== cat.name))
              loadStats()
              loadLeads()
            }}
          />
          <form
            className="relative w-full max-w-xs"
            onSubmit={(e) => {
              e.preventDefault()
              setSearch(searchInput.trim())
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#999]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search school, phone, email…"
              className="h-10 w-full rounded-full border border-black/8 bg-white pl-9 pr-3 text-sm outline-none ring-[#d4ff00] focus:ring-2"
            />
          </form>
        </div>

        <div className="p-2 sm:p-3">
          <LeadsTable
            leads={leads}
            loading={loadingLeads}
            updatingId={updatingId}
            onStatusChange={handleStatusChange}
            onCommentUpdate={handleCommentUpdate}
            onDateOfCallChange={handleDateOfCallChange}
            onFollowUpDateChange={handleFollowUpDateChange}
            onUploadClick={openUploadModal}
          />
        </div>
      </section>
    </div>
  )
}
