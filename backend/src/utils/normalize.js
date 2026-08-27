/**
 * Normalize phone to last 10 digits.
 * Handles Excel floats (9916483926.0), +91, spaces, dashes, leading 0.
 */
export function normalizePhone(value) {
  if (value == null || value === "") return null

  let str = String(value).trim()

  // Excel sometimes gives "9916483926.0"
  if (/^\d+\.0+$/.test(str)) {
    str = str.replace(/\.0+$/, "")
  }

  const digits = str.replace(/\D/g, "")
  if (!digits) return null

  const last10 = digits.slice(-10)
  return last10.length === 10 ? last10 : null
}

export function normalizeEmail(value) {
  if (value == null || value === "") return null
  const email = String(value).trim().toLowerCase()
  return email || null
}

/**
 * Map spreadsheet deal statuses onto the app enum.
 * Excel often uses "Open" for untouched leads → "New".
 */
export function normalizeDealStatus(value) {
  if (value == null || value === "") return "New"

  const raw = String(value).trim()
  const key = raw.toLowerCase()

  const aliases = {
    open: "New",
    new: "New",
    "in progress": "In Progress",
    inprogress: "In Progress",
    interested: "Interested",
    "not interested": "Not Interested",
    notinterested: "Not Interested",
    rnr: "RNR",
    "call back requested": "Call Back Requested",
    callback: "Call Back Requested",
    "call back": "Call Back Requested",
    "closed won": "Closed Won",
    won: "Closed Won",
    "closed lost": "Closed Lost",
    lost: "Closed Lost",
  }

  if (aliases[key]) return aliases[key]

  // Exact enum match (preserve casing from constants via alias keys above)
  const match = Object.values(aliases).find((s) => s.toLowerCase() === key)
  return match || "New"
}

export function toOptionalString(value) {
  if (value == null || value === "") return undefined
  return String(value).trim() || undefined
}

export function toOptionalNumber(value) {
  if (value == null || value === "") return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

export function toOptionalDate(value) {
  if (value == null || value === "") return undefined
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d
}
