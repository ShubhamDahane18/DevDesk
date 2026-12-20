import express from "express";
import { getDatabaseStatus } from "../config/database.js";

const router = express.Router();

router.get("/", (_request, response) => {
  const database = getDatabaseStatus();
  const isReady = database === "connected";

  response.status(isReady ? 200 : 503).json({
    status: isReady ? "ok" : "unavailable",
    database,
  });
});

export default router;
