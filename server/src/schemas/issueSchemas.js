import { z } from "zod";

const statuses = ["Open", "In Progress", "Resolved"];
const priorities = ["Low", "Medium", "High", "Critical"];
const categories = ["Frontend", "Backend", "Database", "DevOps", "Other"];

const issueFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  status: z.enum(statuses),
  priority: z.enum(priorities),
  category: z.enum(categories),
};

const issueWriteSchema = z.object(issueFields).strict();

const createIssueSchema = issueWriteSchema
  .pick({ title: true, description: true })
  .extend({
    status: issueFields.status.default("Open"),
    priority: issueFields.priority.default("Medium"),
    category: issueFields.category.default("Other"),
  })
  .strict();

const updateIssueSchema = issueWriteSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: "At least one issue field must be provided" },
);

const replaceIssueSchema = issueWriteSchema
  .pick({ title: true, description: true })
  .extend({
    status: issueFields.status,
    priority: issueFields.priority,
    category: issueFields.category,
  })
  .strict();

const updateIssueStatusSchema = z
  .object({ status: issueFields.status })
  .strict();

const listIssuesSchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: issueFields.status.optional(),
  priority: issueFields.priority.optional(),
  category: issueFields.category.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
}).strict();

export {
  createIssueSchema,
  listIssuesSchema,
  replaceIssueSchema,
  updateIssueSchema,
  updateIssueStatusSchema,
};
