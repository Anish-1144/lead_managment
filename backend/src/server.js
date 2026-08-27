import "dotenv/config"
import { connectDB } from "./config/db.js"
import { ensureDefaultCategories } from "./models/Category.js"
import { ensureAdminUser } from "./utils/seedAdmin.js"
import app from "./app.js"

const PORT = Number(process.env.PORT) || 7845
const HOST = process.env.HOST || "0.0.0.0"

async function start() {
  try {
    await connectDB()
    await ensureDefaultCategories()
    await ensureAdminUser()
    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`)
    })
  } catch (error) {
    console.error("Failed to start server:", error.message)
    process.exit(1)
  }
}

start()
