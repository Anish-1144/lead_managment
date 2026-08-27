"use client"

import { Download, FileSpreadsheet, Upload } from "lucide-react"

type Props = {
  step: number
}

export function HowItWorksVisual({ step }: Props) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f3f4f6]">
      {step === 0 && <UploadVisual />}
      {step === 1 && <DashboardVisual />}
      {step === 2 && <ExportVisual />}
    </div>
  )
}

function UploadVisual() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-8">
      <div className="w-full max-w-sm rounded-[24px] border border-black/5 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#111]">Import Excel</p>
            <p className="text-xs text-[#777]">School tracker workbook</p>
          </div>
          <span className="flex size-10 items-center justify-center rounded-full bg-[#d4ff00]">
            <Upload className="size-4 text-[#111]" />
          </span>
        </div>
        <div className="rounded-2xl border-2 border-dashed border-[#bbf7d0] bg-[#f0fdf4] px-4 py-8 text-center">
          <FileSpreadsheet className="mx-auto size-10 text-[#5b21b6]" />
          <p className="mt-3 text-sm font-medium text-[#111]">Complete_School_Tracker.xlsx</p>
          <p className="mt-1 text-xs text-[#777]">Premium · Mid-Range · Budget · Fee Not Listed</p>
        </div>
        <div className="mt-4 rounded-xl bg-[#f0fdf4] px-3 py-2 text-xs text-[#555]">
          Duplicates flagged by phone or email — never auto-deleted
        </div>
      </div>
    </div>
  )
}

function DashboardVisual() {
  const headers = ["School", "City", "Date of Call", "Status"]
  const rows = [
    ["Green Valley School", "Bangalore", "16 Aug 2025", "In Progress"],
    ["Sunrise Academy", "Mysore", "14 Aug 2025", "Interested"],
    ["Heritage Public School", "Chennai", "12 Aug 2025", "New"],
  ]

  return (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap gap-2">
        {["All", "Premium", "Mid-Range", "Budget"].map((tab, i) => (
          <span
            key={tab}
            className={
              i === 1
                ? "rounded-full bg-[#d4ff00] px-3 py-1 text-xs font-medium text-[#111]"
                : "rounded-full border border-black/5 bg-white px-3 py-1 text-xs text-[#555]"
            }
          >
            {tab}
          </span>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-black/5 bg-white">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#5b21b6] text-[10px] font-semibold uppercase tracking-wide text-white">
              {headers.map((h) => (
                <th key={h} className="border-r border-white/15 px-2.5 py-2.5 last:border-r-0">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row[0]} className={i % 2 === 0 ? "bg-white" : "bg-[#f8f6fc]"}>
                {row.map((cell, j) => (
                  <td
                    key={`${row[0]}-${j}`}
                    className="border-r border-black/5 px-2.5 py-2.5 text-[#444] last:border-r-0"
                  >
                    {j === 3 ? (
                      <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium ring-1 ring-black/5">
                        {cell}
                      </span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ExportVisual() {
  const sheets = ["Premium", "Mid-Range", "Budget", "Fee Not Listed"]

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 sm:p-8">
      <div className="w-full max-w-sm rounded-[24px] border border-black/5 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#111]">Export to Excel</p>
            <p className="text-xs text-[#777]">Download by category or status</p>
          </div>
          <span className="flex size-10 items-center justify-center rounded-full bg-[#111]">
            <Download className="size-4 text-white" />
          </span>
        </div>
        <div className="space-y-2">
          {sheets.map((sheet) => (
            <div
              key={sheet}
              className="flex items-center justify-between rounded-xl border border-black/5 bg-[#f0fdf4] px-3 py-2.5"
            >
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="size-4 text-[#5b21b6]" />
                <span className="text-sm font-medium text-[#111]">{sheet}</span>
              </div>
              <span className="text-xs text-[#777]">.xlsx</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#111] text-sm font-medium text-white"
        >
          <Download className="size-4" />
          Download export
        </button>
      </div>
    </div>
  )
}
