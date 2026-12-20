import Issue from "../models/Issue.js";
import { ApiError } from "../middleware/errors.js";

export async function createIssue(request, response) {
  const issue = await Issue.create(request.body);
  response.status(201).json({ issue });
}

export async function listIssues(request, response) {
  const { search, status, priority, category, page, limit } =
    request.validatedQuery || request.query;
  const filter = {};

  if (search) {
    filter.title = { $regex: escapeRegex(search), $options: "i" };
  }
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  const [issues, total] = await Promise.all([
    Issue.find(filter)
      .sort({ updatedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Issue.countDocuments(filter),
  ]);
  response.json({
    issues,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function getIssue(request, response) {
  const issue = await Issue.findById(request.params.id);
  if (!issue) throw new ApiError(404, "Issue not found");
  response.json({ issue });
}

export async function updateIssue(request, response) {
  const issue = await Issue.findByIdAndUpdate(request.params.id, request.body, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!issue) throw new ApiError(404, "Issue not found");
  response.json({ issue });
}

export async function replaceIssue(request, response) {
  const issue = await Issue.findByIdAndUpdate(
    request.params.id,
    { $set: request.body },
    { returnDocument: "after", runValidators: true, overwrite: false },
  );
  if (!issue) throw new ApiError(404, "Issue not found");
  response.json({ issue });
}

export async function updateIssueStatus(request, response) {
  const issue = await Issue.findByIdAndUpdate(
    request.params.id,
    { $set: { status: request.body.status } },
    { returnDocument: "after", runValidators: true },
  );
  if (!issue) throw new ApiError(404, "Issue not found");
  response.json({ issue });
}

export async function deleteIssue(request, response) {
  const issue = await Issue.findByIdAndDelete(request.params.id);
  if (!issue) throw new ApiError(404, "Issue not found");
  response.status(204).end();
}

export async function getDashboardStats(_request, response) {
  const [stats] = await Issue.aggregate([
    {
      $facet: {
        total: [{ $count: "count" }],
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        byCategory: [{ $group: { _id: "$category", count: { $sum: 1 } } }],
        recentIssues: [
          { $sort: { createdAt: -1, _id: -1 } },
          { $limit: 5 },
        ],
      },
    },
  ]);

  response.json({
    total: stats.total[0]?.count || 0,
    byStatus: toCountMap(stats.byStatus),
    byPriority: toCountMap(stats.byPriority),
    byCategory: toCountMap(stats.byCategory),
    recentIssues: stats.recentIssues,
  });
}

function toCountMap(groups) {
  return Object.fromEntries(groups.map(({ _id, count }) => [_id, count]));
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
