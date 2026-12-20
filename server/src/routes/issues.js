import express from "express";
import {
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  updateIssueStatus,
  updateIssue,
  replaceIssue,
} from "../controllers/issues.js";
import {
  createIssueSchema,
  listIssuesSchema,
  replaceIssueSchema,
  updateIssueSchema,
  updateIssueStatusSchema,
} from "../schemas/issueSchemas.js";
import { validate, validateId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", validate(listIssuesSchema, "query"), listIssues);
router.post("/", validate(createIssueSchema), createIssue);
router.get("/:id", validateId, getIssue);
router.put("/:id", validateId, validate(replaceIssueSchema), replaceIssue);
router.patch(
  "/:id/status",
  validateId,
  validate(updateIssueStatusSchema),
  updateIssueStatus,
);
router.patch("/:id", validateId, validate(updateIssueSchema), updateIssue);
router.delete("/:id", validateId, deleteIssue);

export default router;
