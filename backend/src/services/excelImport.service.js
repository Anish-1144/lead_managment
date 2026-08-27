import * as XLSX from "xlsx"
import { Lead } from "../models/Lead.js"
import { DuplicateFlag } from "../models/DuplicateFlag.js"
import { findExistingLead } from "./dedupe.service.js"
import { CATEGORIES } from "../utils/constants.js"
import {
  normalizePhone,
  normalizeEmail,
  normalizeDealStatus,
  toOptionalString,
  toOptionalNumber,
  toOptionalDate,
} from "../utils/normalize.js"

const HEADER_MAP = {
  "school name": "schoolName",
  board: "board",
  fees: "feesText",
  city: "city",
  "contact person": "contactPerson",
  designation: "designation",
  "phone number": "phone",
  "email id": "email",
  "date of call": "dateOfCall",
  "date of visit": "dateOfCall",
  "action taken": "actionTaken",
  "follow-up date": "followUpDate",
  "follow up date": "followUpDate",
  "comment 1": "comment1",
  "comment 2": "comment2",
  "comment 3": "comment3",
  "deal status": "dealStatus",
  "fee max (rs.)": "feeMax",
  "fee max (rs)": "feeMax",
  "fee max": "feeMax",
  "fee max value": "feeMax",
  "dist. from jp nagar 3p": "distance",
  "dist from jp nagar 3p": "distance",
  "dist. from jp nagar": "distance",
  "dist from jp nagar": "distance",
}

function mapHeaders(rawHeaders) {
  const mapping = {}
  rawHeaders.forEach((header, index) => {
    if (header == null) return
    const key = String(header).trim().toLowerCase()
    const field = HEADER_MAP[key]
    if (field) mapping[index] = field
  })
  return mapping
}

function rowToLeadFields(row, mapping) {
  const fields = {}
  for (const [indexStr, field] of Object.entries(mapping)) {
    fields[field] = row[Number(indexStr)]
  }
  return fields
}

function buildLeadDoc(fields, category) {
  const phoneRaw = fields.phone != null ? String(fields.phone).trim() : undefined
  const phoneNormalized = normalizePhone(fields.phone)
  const email = normalizeEmail(fields.email)

  return {
    schoolName: toOptionalString(fields.schoolName),
    board: toOptionalString(fields.board),
    feesText: toOptionalString(fields.feesText),
    feeMax: toOptionalNumber(fields.feeMax),
    city: toOptionalString(fields.city),
    contactPerson: toOptionalString(fields.contactPerson),
    designation: toOptionalString(fields.designation),
    phoneRaw,
    phoneNormalized: phoneNormalized || undefined,
    email: email || undefined,
    dateOfCall: toOptionalDate(fields.dateOfCall),
    actionTaken: toOptionalString(fields.actionTaken),
    followUpDate: toOptionalDate(fields.followUpDate),
    comment1: toOptionalString(fields.comment1),
    comment2: toOptionalString(fields.comment2),
    comment3: toOptionalString(fields.comment3),
    dealStatus: normalizeDealStatus(fields.dealStatus),
    category,
    distance: toOptionalString(fields.distance),
    history: [],
  }
}

function resolveCategory(sheetName) {
  const normalized = String(sheetName).trim().toLowerCase()

  // Exact match, or sheet titles like "Premium (>1.5L)" / "Mid-Range (1L–1.5L)"
  const exact = CATEGORIES.find((c) => c.toLowerCase() === normalized)
  if (exact) return exact

  // Longest prefix first so "Mid-Range" wins over accidental partials
  const ranked = [...CATEGORIES].sort((a, b) => b.length - a.length)
  return ranked.find((c) => normalized.startsWith(c.toLowerCase())) || null
}

async function flagDuplicate({ existingLead, matchType, fields, category, duplicatesFound }) {
  const email = normalizeEmail(fields.email)
  const flag = await DuplicateFlag.create({
    leadId: existingLead._id,
    matchedLeadId: existingLead._id,
    matchType,
    resolved: false,
    incoming: {
      schoolName: toOptionalString(fields.schoolName),
      category,
      phoneRaw: fields.phone != null ? String(fields.phone) : undefined,
      email: email || undefined,
    },
  })

  duplicatesFound.push({
    flagId: flag._id,
    matchType,
    existingLeadId: existingLead._id,
    schoolName: fields.schoolName,
    category,
  })
}

async function processRows(dataRows, mapping, category, duplicatesFound) {
  let inserted = 0
  let skipped = 0

  for (const row of dataRows) {
    if (!Array.isArray(row) || row.every((c) => c == null || c === "")) {
      skipped++
      continue
    }

    const fields = rowToLeadFields(row, mapping)
    const phoneNormalized = normalizePhone(fields.phone)
    const email = normalizeEmail(fields.email)

    if (!phoneNormalized && !email) {
      skipped++
      continue
    }

    const match = await findExistingLead({ phoneNormalized, email })
    if (match) {
      await flagDuplicate({
        existingLead: match.lead,
        matchType: match.matchType,
        fields,
        category,
        duplicatesFound,
      })
      continue
    }

    const doc = buildLeadDoc(fields, category)

    try {
      await Lead.create(doc)
      inserted++
    } catch (err) {
      if (err.code === 11000) {
        const again = await findExistingLead({
          phoneNormalized: doc.phoneNormalized,
          email: doc.email,
        })
        if (again) {
          await flagDuplicate({
            existingLead: again.lead,
            matchType: again.matchType,
            fields,
            category,
            duplicatesFound,
          })
        } else {
          skipped++
        }
      } else {
        throw err
      }
    }
  }

  return { inserted, skipped }
}

/**
 * Parse uploaded workbook buffer → insert leads, flag duplicates.
 * Skips "Follow-Up Reminders" and any non-category sheets.
 * Banner row (index 0) is skipped; row index 1 is treated as headers.
 */
export async function importExcelBuffer(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true })

  let inserted = 0
  let skippedRows = 0
  const duplicatesFound = []

  for (const sheetName of workbook.SheetNames) {
    const category = resolveCategory(sheetName)
    if (!category) continue

    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: null,
      blankrows: false,
      raw: true,
    })

    if (rows.length < 2) continue

    // Prefer banner + headers layout (row 0 banner, row 1 headers)
    let mapping = mapHeaders(rows[1])
    let dataRows = rows.slice(2)

    // Fallback: no banner, row 0 is headers
    if (Object.keys(mapping).length === 0) {
      mapping = mapHeaders(rows[0])
      dataRows = rows.slice(1)
    }

    if (Object.keys(mapping).length === 0) continue

    const result = await processRows(dataRows, mapping, category, duplicatesFound)
    inserted += result.inserted
    skippedRows += result.skipped
  }

  return { inserted, duplicatesFound, skippedRows }
}
