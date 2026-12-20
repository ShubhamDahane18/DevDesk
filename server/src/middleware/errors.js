export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFoundHandler(_request, _response, next) {
  next(new ApiError(404, "Resource not found"));
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error.name === "ZodError") {
    return response.status(400).json({
      error: "Validation failed",
      details: error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      })),
    });
  }

  if (error.name === "ValidationError") {
    return response.status(400).json({
      error: "Validation failed",
      details: Object.values(error.errors).map(({ path, message }) => ({
        path,
        message,
      })),
    });
  }

  if (error.name === "CastError") {
    return response.status(400).json({ error: "Invalid resource identifier" });
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: "Resource already exists" });
  }

  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body is too large" });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({ error: "Invalid JSON request body" });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error("Unhandled API error:", error.name);
  }
  return response.status(status).json({
    error: status >= 500 ? "Internal server error" : error.message,
  });
}
