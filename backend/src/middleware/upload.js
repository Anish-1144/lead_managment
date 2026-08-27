import multer from "multer"

const storage = multer.memoryStorage()

function fileFilter(_req, file, cb) {
  const ok =
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.originalname.toLowerCase().endsWith(".xlsx")

  if (!ok) {
    const err = new Error("Only .xlsx files are allowed")
    err.statusCode = 400
    return cb(err)
  }
  cb(null, true)
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
})
