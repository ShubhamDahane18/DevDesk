import api from "../../services/api.js";

export async function listIssues(params = {}, options = {}) {
  const { data } = await api.get("/issues", { params, ...options });
  return data;
}

export async function getIssue(id, options = {}) {
  const { data } = await api.get(`/issues/${id}`, options);
  return data.issue;
}

export async function createIssue(issue) {
  const { data } = await api.post("/issues", issue);
  return data.issue;
}

export async function replaceIssue(id, issue) {
  const { data } = await api.put(`/issues/${id}`, issue);
  return data.issue;
}

export async function updateIssueStatus(id, status) {
  const { data } = await api.patch(`/issues/${id}/status`, { status });
  return data.issue;
}

export async function deleteIssue(id) {
  await api.delete(`/issues/${id}`);
}

export async function getDashboardStats(options = {}) {
  const { data } = await api.get("/dashboard/stats", options);
  return data;
}
