class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) {
    return res.status(409).json({ message: "Email already exists" });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Server error" : err.message });
}

module.exports = { AppError, errorHandler };