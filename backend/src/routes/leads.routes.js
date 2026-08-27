import { Router } from "express"
import { upload } from "../middleware/upload.js"
import {
  uploadLeads,
  listLeads,
  getLead,
  updateLeadStatus,
  updateLead,
  listDuplicates,
  resolveDuplicate,
  mergeDuplicate,
  listFollowups,
  exportLeads,
  getStats,
  listCategories,
  createCategory,
  deleteCategory,
} from "../controllers/leads.controller.js"

const router = Router()

// Static paths before /:id
router.post("/upload", upload.single("file"), uploadLeads)
router.get("/", listLeads)
router.get("/stats", getStats)
router.get("/categories", listCategories)
router.post("/categories", createCategory)
router.delete("/categories/:id", deleteCategory)
router.get("/export", exportLeads)
router.get("/followups", listFollowups)
router.get("/duplicates", listDuplicates)
router.patch("/duplicates/:flagId/resolve", resolveDuplicate)
router.post("/duplicates/:flagId/merge", mergeDuplicate)

router.get("/:id", getLead)
router.patch("/:id/status", updateLeadStatus)
router.patch("/:id", updateLead)

export default router
