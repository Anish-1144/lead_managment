"use client"

import { FormEvent, useEffect, useState } from "react"
import { FileSpreadsheet, Upload } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { api } from "@/lib/api"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported?: () => void
}

export function UploadModal({ open, onOpenChange, onImported }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    inserted: number
    duplicatesFound: unknown[]
    skippedRows: number
  } | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open) {
      setFile(null)
      setError("")
      setResult(null)
      setLoading(false)
    }
  }, [open])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!file) {
      setError("Choose an .xlsx file first")
      return
    }
    setError("")
    setResult(null)
    setLoading(true)
    try {
      const summary = await api.uploadExcel(file)
      setResult(summary)
      onImported?.()
      window.dispatchEvent(new Event("leads-imported"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-[28px] border-black/5 bg-[#f7f8fb] p-0 sm:rounded-[28px]">
        <DialogHeader className="border-b border-black/5 px-6 py-5 text-left">
          <DialogTitle className="text-xl font-semibold tracking-tight text-[#111]">
            Import Excel
          </DialogTitle>
          <DialogDescription className="text-sm text-[#777]">
            Imports Premium / Mid-Range / Budget / Fee Not Listed. Follow-Up Reminders is skipped.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 px-6 py-5">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-black/15 bg-white px-6 py-10 transition hover:border-[#111]/35">
            <span className="flex size-14 items-center justify-center rounded-full bg-[#d4ff00]">
              <FileSpreadsheet className="size-6 text-[#111]" />
            </span>
            <div className="text-center">
              <p className="font-medium text-[#111]">
                {file ? file.name : "Drop or choose .xlsx tracker"}
              </p>
              <p className="mt-1 text-xs text-[#888]">Max 10MB · Excel only</p>
            </div>
            <input
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
          )}

          {result && (
            <div className="rounded-2xl bg-[#d4ff00]/35 px-4 py-3 text-sm text-[#222]">
              <p className="font-medium">Import complete</p>
              <p className="mt-1">
                Inserted <strong>{result.inserted}</strong> · Duplicates flagged{" "}
                <strong>{result.duplicatesFound.length}</strong> · Skipped{" "}
                <strong>{result.skippedRows}</strong>
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-black/10 bg-white text-sm font-medium text-[#333]"
            >
              {result ? "Close" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={loading || !file}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#111] text-sm font-medium text-white disabled:opacity-50"
            >
              <Upload className="size-4" />
              {loading ? "Importing…" : "Import leads"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
