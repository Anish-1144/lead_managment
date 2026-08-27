"use client"

import { FormEvent, useState } from "react"
import { ChevronDown, Plus, Loader2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export type CommentEntry = {
  label: string
  text: string
  isLatest: boolean
}

/** comment3 is newest, then comment2, then comment1 — matches Excel sheets */
export function buildCommentTimeline(comment1?: string, comment2?: string, comment3?: string): CommentEntry[] {
  const raw = [
    { label: "Comment 1", text: (comment1 || "").trim() },
    { label: "Comment 2", text: (comment2 || "").trim() },
    { label: "Comment 3", text: (comment3 || "").trim() },
  ].filter((c) => c.text)

  if (!raw.length) return []

  return raw.map((c, i) => ({
    ...c,
    isLatest: i === raw.length - 1,
  }))
}

export function getLatestComment(comment1?: string, comment2?: string, comment3?: string) {
  const timeline = buildCommentTimeline(comment1, comment2, comment3)
  return timeline.length ? timeline[timeline.length - 1].text : ""
}

/** Fill next empty slot, or shift 1←2←3 and put new text in comment3 */
export function nextCommentFields(
  comment1: string | undefined,
  comment2: string | undefined,
  comment3: string | undefined,
  newText: string
) {
  const text = newText.trim()
  const c1 = (comment1 || "").trim()
  const c2 = (comment2 || "").trim()
  const c3 = (comment3 || "").trim()

  if (!c1) return { comment1: text, comment2: c2 || undefined, comment3: c3 || undefined }
  if (!c2) return { comment1: c1, comment2: text, comment3: c3 || undefined }
  if (!c3) return { comment1: c1, comment2: c2, comment3: text }
  return { comment1: c2, comment2: c3, comment3: text }
}

type Props = {
  leadId: string
  comment1?: string
  comment2?: string
  comment3?: string
  width: number
  disabled?: boolean
  onAddComment: (
    leadId: string,
    fields: { comment1?: string; comment2?: string; comment3?: string }
  ) => Promise<void> | void
}

export function CommentsCell({
  leadId,
  comment1,
  comment2,
  comment3,
  width,
  disabled,
  onAddComment,
}: Props) {
  const [draft, setDraft] = useState("")
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)

  const timeline = buildCommentTimeline(comment1, comment2, comment3)
  const latest = timeline.length ? timeline[timeline.length - 1] : null
  const previous = timeline.filter((c) => !c.isLatest)

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    e.stopPropagation()
    const text = draft.trim()
    if (!text || saving) return

    setSaving(true)
    try {
      const fields = nextCommentFields(comment1, comment2, comment3, text)
      await onAddComment(leadId, fields)
      setDraft("")
    } finally {
      setSaving(false)
    }
  }

  return (
    <td
      style={{ width, maxWidth: width, minWidth: width }}
      className="overflow-hidden border-r border-black/5 px-2.5 py-2.5"
    >
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex w-full max-w-full items-center gap-1 rounded-lg px-1.5 py-1 text-left text-sm transition",
              "hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4ff00]",
              latest ? "text-[#333]" : "text-[#999]"
            )}
            title={latest?.text || "Add comment"}
          >
            <span className="min-w-0 flex-1 truncate">{latest?.text || "Add comment…"}</span>
            <ChevronDown className="size-3.5 shrink-0 text-[#888]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-80 max-w-[min(90vw,22rem)] rounded-2xl p-2"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <DropdownMenuLabel className="text-xs font-medium text-[#888]">Comments</DropdownMenuLabel>
          <DropdownMenuSeparator />

          <form onSubmit={handleAdd} className="mb-2 flex gap-2 px-1 pt-1" onClick={(e) => e.stopPropagation()}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={disabled || saving}
              placeholder="Write a new comment…"
              className="h-9 min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none ring-[#d4ff00] focus:ring-2 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={disabled || saving || !draft.trim()}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#111] text-white disabled:opacity-40"
              aria-label="Add comment"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            </button>
          </form>

          <div className="max-h-56 space-y-2 overflow-y-auto px-1 py-1">
            {latest ? (
              <div className="rounded-xl bg-[#d4ff00]/35 px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#555]">
                  {latest.label} · Latest
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#111]">{latest.text}</p>
              </div>
            ) : (
              <p className="px-1 py-2 text-xs text-[#888]">No comments yet — add the first one above.</p>
            )}

            {previous
              .slice()
              .reverse()
              .map((c) => (
                <div key={c.label} className="rounded-xl bg-[#f3f4f6] px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#888]">
                    {c.label} · Previous
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#444]">{c.text}</p>
                </div>
              ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </td>
  )
}
