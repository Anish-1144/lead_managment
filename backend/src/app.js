import express from "express"
import cors from "cors"
import authRoutes from "./routes/authRoutes.js"
import leadsRoutes from "./routes/leads.routes.js"
import adminRoutes from "./routes/admin.routes.js"
import { errorHandler, notFound } from "./middleware/errorHandler.js"

const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3847",
    credentials: true,
  })
)
app.use(express.json())

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Lead management API is running" })
})

app.use("/api/auth", authRoutes)
app.use("/api/leads", leadsRoutes)
app.use("/api/admin", adminRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
