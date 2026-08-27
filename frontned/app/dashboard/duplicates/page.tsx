"use client"

import { useCallback, useEffect, useState } from "react"
import { api } from "@/lib/api"
import {
  DuplicatesTable,
  type DuplicateFlagRow,
} from "@/components/dashboard/duplicates-table"

export default function DuplicatesPage() {
  const [flags, setFlags] = useState<DuplicateFlagRow[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getDuplicates()
      setFlags(data.duplicates as DuplicateFlagRow[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function dismiss(flagId: string) {
    setBusyId(flagId)
    try {
      await api.resolveDuplicate(flagId)
      setFlags((prev) => prev.filter((f) => f._id !== flagId))
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to resolve")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Duplicates</h1>
        <p className="text-sm text-[#777]">
          Flagged by phone or email — {flags.length} unresolved
        </p>
      </div>

      <section className="rounded-[28px] border border-black/5 bg-[#f3f4f6]">
        <div className="p-2 sm:p-3">
          <DuplicatesTable
            flags={flags}
            loading={loading}
            busyId={busyId}
            onDismiss={dismiss}
          />
        </div>
      </section>
    </div>
  )
}
