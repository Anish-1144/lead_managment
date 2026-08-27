import { ArrowRight, LineChart, Upload, Users } from "lucide-react"

const STEPS = [
  {
    icon: Upload,
    step: "01",
    title: "Import your Excel",
    description: "Upload the school tracker workbook. Sheets map to categories automatically.",
  },
  {
    icon: Users,
    step: "02",
    title: "Manage leads daily",
    description: "Filter by category, sort by city or fees, update status, and log comments inline.",
  },
  {
    icon: LineChart,
    step: "03",
    title: "Track & export",
    description: "Monitor follow-ups and charts on the dashboard, then export when you need Excel again.",
  },
]

export function LandingSteps() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">How it works</h2>
        <p className="mt-3 text-sm text-[#777] sm:text-base">
          From spreadsheet to live pipeline in three steps
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((item) => (
          <article
            key={item.step}
            className="relative rounded-[28px] border border-black/5 bg-[#f3f4f6] p-6"
          >
            <span className="text-xs font-semibold text-[#5b21b6]">{item.step}</span>
            <span className="mt-4 flex size-11 items-center justify-center rounded-2xl bg-[#111] text-[#d4ff00]">
              <item.icon className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-[#111]">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#666]">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function LandingCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pb-24">
      <div className="rounded-[32px] bg-[#111] px-6 py-10 text-center sm:px-10 sm:py-14">
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Ready to move off Excel?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-white/70 sm:text-base">
          Sign in to import your tracker, manage school leads by category, and keep every call
          logged in one place.
        </p>
        <a
          href="/login"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#d4ff00] px-6 text-sm font-semibold text-[#111] hover:bg-[#c8f000]"
        >
          Get started free
          <ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="border-t border-black/5 bg-white/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-[#111]">LeadTrack</p>
        <p className="text-xs text-[#888]">LeadTrack · Built for sales teams</p>
        <a href="/login" className="text-sm font-medium text-[#444] hover:text-[#111]">
          Log in
        </a>
      </div>
    </footer>
  )
}
