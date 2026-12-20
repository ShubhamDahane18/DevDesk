import mongoose from "mongoose";
import { ApiError } from "./errors.js";

export function validate(schema, source = "body") {
  return (request, _response, next) => {
    const result = schema.safeParse(request[source]);
    if (!result.success) {
      return next(result.error);
    }

    if (source === "query") {
      request.validatedQuery = result.data;
    } else {
      request[source] = result.data;
    }
    return next();
  };
}

export function validateId(request, _response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return next(new ApiError(400, "Invalid resource identifier"));
  }
  return next();
}
