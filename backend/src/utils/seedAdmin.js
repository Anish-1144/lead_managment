import { User } from "../models/User.js"

/**
 * Ensure the admin account from env exists (ADMIN_EMAIL / ADMIN_PASSWORD).
 * Updates password + role if the user already exists.
 */
export async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const name = (process.env.ADMIN_NAME || "Admin").trim()

  if (!email || !password) {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin seed")
    return
  }

  let user = await User.findOne({ email }).select("+password")

  if (!user) {
    user = await User.create({
      name,
      email,
      password,
      role: "admin",
    })
    console.log(`Admin user created: ${email}`)
    return
  }

  let dirty = false
  if (user.role !== "admin") {
    user.role = "admin"
    dirty = true
  }
  if (user.name !== name) {
    user.name = name
    dirty = true
  }
  // Keep password in sync with env for the seeded admin account
  const matches = await user.comparePassword(password)
  if (!matches) {
    user.password = password
    dirty = true
  }

  if (dirty) {
    await user.save()
    console.log(`Admin user updated: ${email}`)
  } else {
    console.log(`Admin user ready: ${email}`)
  }
}
