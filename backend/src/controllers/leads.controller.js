import asyncHandler from "express-async-handler"
import { Lead } from "../models/Lead.js"
import { DuplicateFlag } from "../models/DuplicateFlag.js"
import { Category } from "../models/Category.js"
import { importExcelBuffer } from "../services/excelImport.service.js"
import { exportLeadsToExcel } from "../services/excelExport.service.js"
import { getFollowups } from "../services/followups.service.js"
import { DEAL_STATUSES } from "../utils/constants.js"
import {
  normalizePhone,
  normalizeEmail,
  toOptionalString,
  toOptionalNumber,
  toOptionalDate,
} from "../utils/normalize.js"

export const uploadLeads = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error("No file uploaded. Send an .xlsx file as field \"file\".")
  }

  const summary = await importExcelBuffer(req.file.buffer)
  res.status(201).json(summary)
})

export const listLeads = asyncHandler(async (req, res) => {
  const {
    category,
    status,
    city,
    search,
    page = 1,
    limit = 50,
  } = req.query

  const filter = {}
  if (category) filter.category = category
  if (status) filter.dealStatus = status
  if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, "i")

  if (search) {
    const q = escapeRegex(String(search).trim())
    const phoneQ = String(search).replace(/\D/g, "")
    filter.$or = [
      { schoolName: new RegExp(q, "i") },
      { contactPerson: new RegExp(q, "i") },
      { email: new RegExp(q, "i") },
      ...(phoneQ ? [{ phoneNormalized: new RegExp(phoneQ) }, { phoneRaw: new RegExp(q, "i") }] : []),
    ]
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50))
  const skip = (pageNum - 1) * limitNum

  const [leads, total] = await Promise.all([
    Lead.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limitNum),
    Lead.countDocuments(filter),
  ])

  res.json({
    leads,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  })
})

export const getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
  if (!lead) {
    res.status(404)
    throw new Error("Lead not found")
  }
  res.json(lead)
})

export const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body
  if (!status || !DEAL_STATUSES.includes(status)) {
    res.status(400)
    throw new Error(`status must be one of: ${DEAL_STATUSES.join(", ")}`)
  }

  const lead = await Lead.findById(req.params.id)
  if (!lead) {
    res.status(404)
    throw new Error("Lead not found")
  }

  const oldStatus = lead.dealStatus
  lead.history.push({
    oldStatus,
    newStatus: status,
    note: note || undefined,
    changedAt: new Date(),
  })
  lead.dealStatus = status
  await lead.save()

  res.json(lead)
})

export const updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id)
  if (!lead) {
    res.status(404)
    throw new Error("Lead not found")
  }

  const allowed = [
    "schoolName",
    "board",
    "feesText",
    "feeMax",
    "city",
    "contactPerson",
    "designation",
    "phoneRaw",
    "email",
    "dateOfCall",
    "actionTaken",
    "followUpDate",
    "comment1",
    "comment2",
    "comment3",
    "category",
    "distance",
  ]

  for (const key of allowed) {
    if (req.body[key] === undefined) continue

    if (key === "email") {
      lead.email = normalizeEmail(req.body.email) || undefined
    } else if (key === "phoneRaw") {
      lead.phoneRaw = toOptionalString(req.body.phoneRaw)
      lead.phoneNormalized = normalizePhone(req.body.phoneRaw) || undefined
    } else if (key === "feeMax") {
      lead.feeMax = toOptionalNumber(req.body.feeMax)
    } else if (key === "dateOfCall" || key === "followUpDate") {
      if (req.body[key] === null || req.body[key] === "") {
        lead.set(key, null)
      } else {
        lead[key] = toOptionalDate(req.body[key])
      }
    } else if (key === "category") {
      const name = toOptionalString(req.body.category)
      if (name) {
        const exists = await Category.findOne({ name })
        if (!exists) {
          res.status(400)
          throw new Error("Unknown category. Create it first from the + button.")
        }
      }
      lead.category = name
    } else {
      lead[key] = toOptionalString(req.body[key])
    }
  }

  await lead.save()
  res.json(lead)
})

export const listDuplicates = asyncHandler(async (_req, res) => {
  const flags = await DuplicateFlag.find({ resolved: false })
    .populate("leadId")
    .populate("matchedLeadId")
    .sort({ createdAt: -1 })

  res.json({ duplicates: flags })
})

export const resolveDuplicate = asyncHandler(async (req, res) => {
  const flag = await DuplicateFlag.findById(req.params.flagId)
  if (!flag) {
    res.status(404)
    throw new Error("Duplicate flag not found")
  }
  flag.resolved = true
  await flag.save()
  res.json({ message: "Duplicate flag resolved", flag })
})

export const mergeDuplicate = asyncHandler(async (req, res) => {
  const { keepId, discardId } = req.body
  if (!keepId || !discardId) {
    res.status(400)
    throw new Error("keepId and discardId are required")
  }
  if (String(keepId) === String(discardId)) {
    res.status(400)
    throw new Error("keepId and discardId must be different")
  }

  const flag = await DuplicateFlag.findById(req.params.flagId)
  if (!flag) {
    res.status(404)
    throw new Error("Duplicate flag not found")
  }

  const [keep, discard] = await Promise.all([
    Lead.findById(keepId),
    Lead.findById(discardId),
  ])

  if (!keep || !discard) {
    res.status(404)
    throw new Error("One or both leads not found")
  }

  const fillIfEmpty = ["comment1", "comment2", "comment3", "actionTaken", "contactPerson", "designation"]
  for (const field of fillIfEmpty) {
    if (!keep[field] && discard[field]) {
      keep[field] = discard[field]
    }
  }

  if (discard.history?.length) {
    keep.history = [...(keep.history || []), ...discard.history]
  }

  await keep.save()
  await Lead.findByIdAndDelete(discardId)

  flag.resolved = true
  await flag.save()

  // Resolve any other flags that referenced the discarded lead
  await DuplicateFlag.updateMany(
    {
      resolved: false,
      $or: [{ leadId: discardId }, { matchedLeadId: discardId }],
    },
    { $set: { resolved: true } }
  )

  res.json({ message: "Leads merged", lead: keep })
})

export const listFollowups = asyncHandler(async (req, res) => {
  const range = req.query.range || "today"
  const leads = await getFollowups(range)
  res.json({ range, count: leads.length, leads })
})

export const exportLeads = asyncHandler(async (req, res) => {
  const buffer = await exportLeadsToExcel({
    category: req.query.category,
    status: req.query.status,
  })

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  )
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="leads-export-${Date.now()}.xlsx"`
  )
  res.send(buffer)
})

export const getStats = asyncHandler(async (_req, res) => {
  const [byCategory, byStatus, total, unresolvedDuplicates] = await Promise.all([
    Lead.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    Lead.aggregate([{ $group: { _id: "$dealStatus", count: { $sum: 1 } } }]),
    Lead.countDocuments(),
    DuplicateFlag.countDocuments({ resolved: false }),
  ])

  res.json({
    total,
    unresolvedDuplicates,
    byCategory: Object.fromEntries(byCategory.map((r) => [r._id || "Unknown", r.count])),
    byStatus: Object.fromEntries(byStatus.map((r) => [r._id || "Unknown", r.count])),
  })
})

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ isDefault: -1, name: 1 })
  res.json({
    categories: categories.map((c) => ({
      id: c._id,
      name: c.name,
      isDefault: c.isDefault,
    })),
  })
})

export const createCategory = asyncHandler(async (req, res) => {
  const name = toOptionalString(req.body.name)
  if (!name) {
    res.status(400)
    throw new Error("Category name is required")
  }
  if (name.toLowerCase() === "all") {
    res.status(400)
    throw new Error('Category name cannot be "All"')
  }
  if (name.length > 40) {
    res.status(400)
    throw new Error("Category name must be 40 characters or less")
  }

  const existing = await Category.findOne({
    name: new RegExp(`^${escapeRegex(name)}$`, "i"),
  })
  if (existing) {
    res.status(400)
    throw new Error("A category with this name already exists")
  }

  const category = await Category.create({ name, isDefault: false })
  res.status(201).json({
    category: {
      id: category._id,
      name: category.name,
      isDefault: category.isDefault,
    },
  })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
  if (!category) {
    res.status(404)
    throw new Error("Category not found")
  }

  const name = category.name
  await category.deleteOne()

  // Keep lead records; clear category label so they stay under All
  const leadsResult = await Lead.updateMany({ category: name }, { $unset: { category: 1 } })

  res.json({
    message: "Category deleted",
    name,
    leadsUpdated: leadsResult.modifiedCount || 0,
  })
})

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
