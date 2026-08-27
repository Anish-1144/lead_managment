import asyncHandler from "express-async-handler"
import { User } from "../models/User.js"
import { Lead } from "../models/Lead.js"
import { DuplicateFlag } from "../models/DuplicateFlag.js"
import { Category, ensureDefaultCategories } from "../models/Category.js"

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [users, leads, unresolvedDuplicates, categories, byRole, byStatus, byCategory] =
    await Promise.all([
      User.countDocuments(),
      Lead.countDocuments(),
      DuplicateFlag.countDocuments({ resolved: false }),
      Category.countDocuments(),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$dealStatus", count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ])

  res.json({
    users,
    leads,
    unresolvedDuplicates,
    categories,
    byRole: Object.fromEntries(byRole.map((r) => [r._id || "unknown", r.count])),
    byStatus: Object.fromEntries(byStatus.map((r) => [r._id || "Unknown", r.count])),
    byCategory: Object.fromEntries(byCategory.map((r) => [r._id || "Unknown", r.count])),
  })
})

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 })
  res.json({
    users: users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    })),
  })
})

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body
  if (!["user", "admin"].includes(role)) {
    res.status(400)
    throw new Error('role must be "user" or "admin"')
  }

  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error("User not found")
  }

  // Prevent removing the last admin
  if (user.role === "admin" && role === "user") {
    const adminCount = await User.countDocuments({ role: "admin" })
    if (adminCount <= 1) {
      res.status(400)
      throw new Error("Cannot demote the last admin")
    }
  }

  user.role = role
  await user.save()

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  })
})

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error("User not found")
  }

  if (String(user._id) === String(req.user._id)) {
    res.status(400)
    throw new Error("You cannot delete your own account")
  }

  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" })
    if (adminCount <= 1) {
      res.status(400)
      throw new Error("Cannot delete the last admin")
    }
  }

  await user.deleteOne()
  res.json({ message: "User deleted" })
})

/**
 * Wipe all lead-related data. Keeps user accounts.
 * Requires confirm: "FLUSH" in body.
 */
export const flushAllData = asyncHandler(async (req, res) => {
  if (req.body?.confirm !== "FLUSH") {
    res.status(400)
    throw new Error('Type confirm: "FLUSH" to wipe all lead data')
  }

  const [leadsResult, flagsResult, categoriesResult] = await Promise.all([
    Lead.deleteMany({}),
    DuplicateFlag.deleteMany({}),
    Category.deleteMany({}),
  ])

  await ensureDefaultCategories()

  res.json({
    message: "All lead data flushed",
    deleted: {
      leads: leadsResult.deletedCount || 0,
      duplicates: flagsResult.deletedCount || 0,
      categories: categoriesResult.deletedCount || 0,
    },
  })
})
