import * as XLSX from "xlsx"
import { Lead } from "../models/Lead.js"
import { Category, ensureDefaultCategories } from "../models/Category.js"
import { CATEGORIES } from "../utils/constants.js"

const EXPORT_HEADERS = [
  "SCHOOL NAME",
  "BOARD",
  "FEES",
  "CITY",
  "CONTACT PERSON",
  "DESIGNATION",
  "PHONE NUMBER",
  "EMAIL ID",
  "DATE OF CALL",
  "ACTION TAKEN",
  "FOLLOW-UP DATE",
  "COMMENT 1",
  "COMMENT 2",
  "COMMENT 3",
  "DEAL STATUS",
  "FEE MAX VALUE",
  "DIST. FROM JP NAGAR",
]

function leadToRow(lead) {
  return [
    lead.schoolName || "",
    lead.board || "",
    lead.feesText || "",
    lead.city || "",
    lead.contactPerson || "",
    lead.designation || "",
    lead.phoneRaw || lead.phoneNormalized || "",
    lead.email || "",
    lead.dateOfCall || "",
    lead.actionTaken || "",
    lead.followUpDate || "",
    lead.comment1 || "",
    lead.comment2 || "",
    lead.comment3 || "",
    lead.dealStatus || "",
    lead.feeMax ?? "",
    lead.distance || "",
  ]
}

function safeSheetName(name) {
  // Excel sheet name max 31 chars, no \ / ? * [ ]
  return String(name)
    .replace(/[\\/?*[\]:]/g, "-")
    .slice(0, 31)
}

/**
 * Build an .xlsx buffer grouped by category sheets.
 */
export async function exportLeadsToExcel({ category, status } = {}) {
  const filter = {}
  if (category) filter.category = category
  if (status) filter.dealStatus = status

  const leads = await Lead.find(filter).sort({ schoolName: 1 }).lean()

  await ensureDefaultCategories()
  const stored = await Category.find().sort({ isDefault: -1, name: 1 }).lean()
  const fromDb = stored.map((c) => c.name)
  const fromLeads = [...new Set(leads.map((l) => l.category).filter(Boolean))]
  const categoriesToExport = category
    ? [category]
    : [...new Set([...fromDb, ...fromLeads, ...CATEGORIES])]

  const workbook = XLSX.utils.book_new()
  const usedNames = new Set()

  for (const cat of categoriesToExport) {
    const catLeads = leads.filter((l) => l.category === cat)
    if (!category && catLeads.length === 0 && !CATEGORIES.includes(cat)) continue

    let sheetName = safeSheetName(cat)
    let i = 1
    while (usedNames.has(sheetName)) {
      sheetName = safeSheetName(`${cat.slice(0, 28)}_${i++}`)
    }
    usedNames.add(sheetName)

    const aoa = [EXPORT_HEADERS, ...catLeads.map(leadToRow)]
    const sheet = XLSX.utils.aoa_to_sheet(aoa)
    XLSX.utils.book_append_sheet(workbook, sheet, sheetName)
  }

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })
}
