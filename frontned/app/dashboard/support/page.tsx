"use client"

import { FormEvent, useState } from "react"
import { CheckCircle2, Mail, MessageSquare } from "lucide-react"

export default function SupportPage() {
  const [sent, setSent] = useState(false)
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSent(true)
    setSubject("")
    setMessage("")
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111] sm:text-3xl">Support</h1>
        <p className="text-sm text-[#777]">Get help with imports, duplicates, or your account</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <form
          onSubmit={onSubmit}
          className="rounded-[28px] border border-black/5 bg-[#f3f4f6]/90 p-6 shadow-sm sm:p-8"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#d4ff00]">
              <MessageSquare className="size-5 text-[#111]" />
            </span>
            <div>
              <h2 className="font-semibold text-[#111]">Send a message</h2>
              <p className="text-sm text-[#777]">We typically reply within one business day</p>
            </div>
          </div>

          {sent && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              <CheckCircle2 className="size-4 shrink-0" />
              Message recorded — our team will follow up by email.
            </div>
          )}

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-medium text-[#333]">Subject</span>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-11 w-full rounded-2xl border border-black/8 bg-white px-4 text-sm outline-none ring-[#d4ff00] focus:ring-2"
              placeholder="e.g. Excel import issue"
            />
          </label>

          <label className="mb-5 block">
            <span className="mb-1.5 block text-sm font-medium text-[#333]">Message</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-none rounded-2xl border border-black/8 bg-white px-4 py-3 text-sm outline-none ring-[#d4ff00] focus:ring-2"
              placeholder="Describe what you need help with…"
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#111] px-6 text-sm font-medium text-white hover:bg-[#222]"
          >
            Submit request
          </button>
        </form>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6]/90 p-6 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Mail className="size-4 text-[#555]" />
              <h3 className="font-semibold text-[#111]">Email</h3>
            </div>
            <a href="mailto:support@leadtrack.app" className="text-sm text-[#333] underline-offset-2 hover:underline">
              support@leadtrack.app
            </a>
            <p className="mt-2 text-xs text-[#888]">For urgent import or data issues</p>
          </div>

          <div className="rounded-[28px] border border-black/5 bg-[#f3f4f6]/90 p-6 shadow-sm">
            <h3 className="font-semibold text-[#111]">Quick tips</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#555]">
              <li>· Upload only `.xlsx` files (max 10MB)</li>
              <li>· Follow-Up Reminders sheet is skipped on import</li>
              <li>· Duplicates are flagged by phone, then email</li>
              <li>· Closed leads live under Closed Leads in the nav</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
