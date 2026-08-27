import {
  BarChart3,
  CalendarClock,
  Copy,
  FileSpreadsheet,
  Layers,
  MessageSquare,
} from "lucide-react"

const FEATURES = [
  {
    icon: FileSpreadsheet,
    title: "Excel import & export",
    description:
      "Upload your existing school tracker workbook. Export filtered leads back to Excel by category anytime.",
  },
  {
    icon: Layers,
    title: "Category separations",
    description:
      "Premium, Mid-Range, Budget, and Fee Not Listed — plus custom categories you can add or remove.",
  },
  {
    icon: MessageSquare,
    title: "Inline status & comments",
    description:
      "Update deal status from the table, log comments, and keep a full history of every change.",
  },
  {
    icon: CalendarClock,
    title: "Live follow-ups",
    description:
      "Today, overdue, and upcoming follow-ups are computed from dates — no separate reminder sheet.",
  },
  {
    icon: Copy,
    title: "Duplicate detection",
    description:
      "Phone and email matches are flagged on import so your team never calls the same lead twice.",
  },
  {
    icon: BarChart3,
    title: "Dashboard charts",
    description:
      "See deal status, category breakdown, and follow-up workload at a glance with live graphs.",
  },
]

export function LandingFeatures() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">
          Everything your Excel tracker did — and more
        </h2>
        <p className="mt-3 text-sm text-[#777] sm:text-base">
          Built for school sales teams who need one place to manage calls, categories, and follow-ups.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="rounded-[28px] border border-black/5 bg-[#f3f4f6] p-5 transition hover:bg-white sm:p-6"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#111] text-[#d4ff00]">
              <feature.icon className="size-5" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#111]">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#666]">{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
