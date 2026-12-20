import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

let accessPassword;

api.interceptors.request.use((config) => {
  if (accessPassword) {
    config.headers.Authorization = `Bearer ${accessPassword}`;
  }
  return config;
});

export function setAccessPassword(password) {
  accessPassword = password;
}

export function clearAccessPassword() {
  accessPassword = undefined;
}

export async function verifyAccessPassword(password) {
  await api.post("/auth/verify", {}, {
    headers: { Authorization: `Bearer ${password}` },
  });
}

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
