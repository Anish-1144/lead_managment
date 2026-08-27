import { Router } from "express"
import { protect, adminOnly } from "../middleware/auth.js"
import {
  getAdminOverview,
  listUsers,
  updateUserRole,
  deleteUser,
  flushAllData,
} from "../controllers/admin.controller.js"

const router = Router()

router.use(protect, adminOnly)

router.get("/overview", getAdminOverview)
router.get("/users", listUsers)
router.patch("/users/:id/role", updateUserRole)
router.delete("/users/:id", deleteUser)
router.post("/flush", flushAllData)

export default router
