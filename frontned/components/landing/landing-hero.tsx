import Link from "next/link"
import { ArrowRight, FileSpreadsheet, Upload } from "lucide-react"

export function LandingHero() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8 lg:pb-20">
      <div className="pointer-events-none absolute -left-16 top-0 size-64 rounded-full bg-[#d4ff00]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 top-24 size-72 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#d4ff00] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#111]">
            LeadTrack
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#111] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            Replace Excel with a live leads pipeline
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#666] sm:text-lg">
            Import your school tracker, manage Premium / Mid-Range / Budget categories, update
            deal status, track follow-ups, and export back to Excel — all in one dashboard.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111] px-6 text-sm font-medium text-white hover:bg-[#222]"
            >
              Open dashboard
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#preview"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-black/8 bg-white/90 px-6 text-sm font-medium text-[#222] hover:bg-white"
            >
              See preview
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-3 sm:max-w-md">
            <StatPill label="Categories" value="4+" />
            <StatPill label="Status flow" value="8" />
            <StatPill label="Follow-ups" value="Live" highlight />
          </div>
        </div>

        <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5 shadow-xl sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#111]">Quick import</p>
              <p className="text-xs text-[#777]">Upload your existing Excel tracker</p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-full bg-[#d4ff00]">
              <Upload className="size-4 text-[#111]" />
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
            <div className="bg-[#5b21b6] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Premium · Mid-Range · Budget · Fee Not Listed
            </div>
            <div className="divide-y divide-black/5 p-3 text-sm">
              <PreviewRow school="Green Valley School" city="Bangalore" status="In Progress" />
              <PreviewRow school="Sunrise Academy" city="Mysore" status="Interested" />
              <PreviewRow school="Heritage Public School" city="Chennai" status="New" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-xs text-[#666] ring-1 ring-black/5">
            <FileSpreadsheet className="size-4 shrink-0 text-[#5b21b6]" />
            Parses sheets, flags duplicates, keeps full call history
          </div>
        </div>
      </div>
    </section>
  )
}

function StatPill({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-2xl bg-[#d4ff00] px-3 py-3"
          : "rounded-2xl border border-black/5 bg-white/80 px-3 py-3"
      }
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-[#666]">{label}</p>
      <p className="mt-1 text-xl font-semibold text-[#111]">{value}</p>
    </div>
  )
}

function PreviewRow({
  school,
  city,
  status,
}: {
  school: string
  city: string
  status: string
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <div className="min-w-0">
        <p className="truncate font-medium text-[#111]">{school}</p>
        <p className="text-xs text-[#888]">{city}</p>
      </div>
      <span className="shrink-0 rounded-full bg-[#f3f4f6] px-2.5 py-1 text-[10px] font-medium text-[#444] ring-1 ring-black/5">
        {status}
      </span>
    </div>
  )
}
