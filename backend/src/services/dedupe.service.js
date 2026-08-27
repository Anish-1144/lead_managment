import { Lead } from "../models/Lead.js"

/**
 * Find an existing lead by normalized phone first, then email.
 * Returns { lead, matchType } or null.
 */
export async function findExistingLead({ phoneNormalized, email }) {
  if (phoneNormalized) {
    const byPhone = await Lead.findOne({ phoneNormalized })
    if (byPhone) return { lead: byPhone, matchType: "phone" }
  }

  if (email) {
    const byEmail = await Lead.findOne({ email })
    if (byEmail) return { lead: byEmail, matchType: "email" }
  }

  return null
}
