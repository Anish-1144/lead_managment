import { Lead } from "../models/Lead.js"
import { CLOSED_STATUSES } from "../utils/constants.js"

function startOfDay(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function endOfDay(date = new Date()) {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

/**
 * Live follow-up queries — never a separate collection.
 * range: today | overdue | upcoming
 */
export async function getFollowups(range = "today") {
  const todayStart = startOfDay()
  const todayEnd = endOfDay()

  const base = {
    followUpDate: { $ne: null, $exists: true },
    dealStatus: { $nin: CLOSED_STATUSES },
  }

  let filter = { ...base }

  if (range === "today") {
    filter.followUpDate = { $gte: todayStart, $lte: todayEnd }
  } else if (range === "overdue") {
    filter.followUpDate = { $lt: todayStart }
  } else if (range === "upcoming") {
    filter.followUpDate = { $gt: todayEnd }
  } else {
    const err = new Error('range must be "today", "overdue", or "upcoming"')
    err.statusCode = 400
    throw err
  }

  return Lead.find(filter).sort({ followUpDate: 1 })
}
