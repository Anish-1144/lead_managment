"use client"

import { FormEvent, useState } from "react"
import { Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { api } from "@/lib/api"

export type CategoryItem = {
  id: string
  name: string
  isDefault?: boolean
}

type Props = {
  categories: CategoryItem[]
  value: string
  onChange: (value: string) => void
  counts?: Record<string, number>
  onCategoryCreated?: (category: CategoryItem) => void
  onCategoryDeleted?: (category: CategoryItem) => void
}

export function CategoryTabs({
  categories,
  value,
  onChange,
  counts,
  onCategoryCreated,
  onCategoryDeleted,
}: Props) {
  const [open, setOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null)
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const tabs = ["All", ...categories.map((c) => c.name)]

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError("Enter a category name")
      return
    }
    setError("")
    setLoading(true)
    try {
      const { category } = await api.createCategory(trimmed)
      onCategoryCreated?.(category)
      onChange(category.name)
      setName("")
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category")
    } finally {
      setLoading(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setError("")
    try {
      await api.deleteCategory(deleteTarget.id)
      onCategoryDeleted?.(deleteTarget)
      if (value === deleteTarget.name) onChange("All")
      setDeleteTarget(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = value === tab
          const count = tab === "All" ? undefined : counts?.[tab]
          const meta = categories.find((c) => c.name === tab)
          const canDelete = Boolean(meta)

          return (
            <div key={tab} className="group relative inline-flex items-center">
              <button
                type="button"
                onClick={() => onChange(tab)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  canDelete && "pr-7",
                  active
                    ? "bg-[#d4ff00] text-[#111]"
                    : "border border-black/5 bg-white/70 text-[#555] hover:bg-white"
                )}
              >
                {tab}
                {count != null && (
                  <span className={cn("ml-1.5 text-xs", active ? "text-[#333]" : "text-[#999]")}>
                    {count}
                  </span>
                )}
              </button>

              {canDelete && meta && (
                <button
                  type="button"
                  title={`Delete ${tab}`}
                  aria-label={`Delete ${tab}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setError("")
                    setDeleteTarget(meta)
                  }}
                  className={cn(
                    "absolute right-1 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full",
                    "opacity-0 transition group-hover:opacity-100 focus:opacity-100",
                    active
                      ? "text-[#333] hover:bg-black/10"
                      : "text-[#888] hover:bg-black/5 hover:text-[#111]"
                  )}
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          )
        })}

        <button
          type="button"
          onClick={() => {
            setError("")
            setName("")
            setOpen(true)
          }}
          className="inline-flex size-8 items-center justify-center rounded-full border border-dashed border-black/20 bg-white text-[#333] transition hover:border-[#111] hover:bg-[#d4ff00]"
          aria-label="Add category"
          title="Add category"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-[28px] border-black/5 bg-[#f7f8fb] sm:rounded-[28px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-[#111]">New category</DialogTitle>
            <DialogDescription className="text-sm text-[#777]">
              Create a custom separation for your leads (e.g. International, VIP).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4 pt-1">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[#333]">Name</span>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                placeholder="Category name"
                className="h-11 w-full rounded-2xl border border-black/8 bg-white px-4 text-sm outline-none ring-[#d4ff00] focus:ring-2"
              />
            </label>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 flex-1 rounded-full border border-black/10 bg-white text-sm font-medium text-[#333]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-11 flex-1 rounded-full bg-[#111] text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? "Creating…" : "Create"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <DialogContent className="max-w-md rounded-[28px] border-black/5 bg-[#f7f8fb] sm:rounded-[28px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-[#111]">Delete category?</DialogTitle>
            <DialogDescription className="text-sm text-[#777]">
              Remove <span className="font-medium text-[#333]">{deleteTarget?.name}</span> from the
              tabs. Leads in this category stay in the system under All.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="h-11 flex-1 rounded-full border border-black/10 bg-white text-sm font-medium text-[#333]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDelete}
              className="h-11 flex-1 rounded-full bg-rose-600 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
