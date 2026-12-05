exports.notFound = (req, res) =>
  res
    .status(404)
    .json({ success: false, message: `Route not found:${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Server error";

  // multer error
  if (err.name === "MulterError") {
    status = 400;
    if (err.code === "LIMIT_FILE_SIZE") message = "File too large (max 5MB)";
  }

  // validation error
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.erros)
      .map((e) => e.message)
      .json(", ");
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID";
  }

  if (err.code === 11000) {
    status = 409;
    message =
      err.keyPattern && err.keyPattern.email
        ? "Email already registered"
        : "You have already applied for this job";
  }

  res.status(status).json({ success: false, message });
};
