import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";
import { ApiError } from "./errors.js";

export function requireAccessPassword(request, _response, next) {
  const authorization = request.get("authorization") || "";
  const [scheme, providedPassword, ...extraParts] = authorization.split(" ");

  if (
    scheme !== "Bearer"
    || !providedPassword
    || extraParts.length > 0
    || !matchesConfiguredPassword(providedPassword)
  ) {
    return next(new ApiError(401, "Authentication required"));
  }

  return next();
}

function matchesConfiguredPassword(providedPassword) {
  const providedHash = createHash("sha256").update(providedPassword).digest();
  const expectedHash = createHash("sha256").update(env.ACCESS_PASSWORD).digest();
  return timingSafeEqual(providedHash, expectedHash);
}
