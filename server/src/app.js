import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { getDashboardStats } from "./controllers/issues.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import issueRoutes from "./routes/issues.js";
import healthRoute from "./routes/health.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
  }),
);
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use(express.json({ limit: "1mb" }));

app.use("/api/health", healthRoute);
app.use("/api", apiRateLimiter);

app.get("/api/dashboard/stats", getDashboardStats);
app.use("/api/issues", issueRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
