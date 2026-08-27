export function errorHandler(err, _req, res, _next) {
  console.error(err)

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File too large. Max size is 10MB." })
    }
    return res.status(400).json({ message: err.message })
  }

  const status = err.statusCode || err.status || 500
  res.status(status).json({
    message: err.message || "Internal server error",
  })
}

export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found" })
}
