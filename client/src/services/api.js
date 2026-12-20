import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

export function getErrorMessage(error) {
  const response = error.response?.data;
  const details = Array.isArray(response?.details)
    ? response.details
      .filter((detail) => detail && typeof detail.message === "string")
      .map(({ path, message }) => (path ? `${path}: ${message}` : message))
      .join("; ")
    : "";
  return [response?.error, details].filter(Boolean).join(": ")
    || "Something went wrong. Please try again.";
}

export default api;
