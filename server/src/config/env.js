import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));

export const environmentFilePaths = {
  server: path.resolve(serverDirectory, "../../.env"),
  root: path.resolve(serverDirectory, "../../../.env"),
};

dotenv.config({ path: environmentFilePaths.server });
dotenv.config({ path: environmentFilePaths.root });

export const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  MONGODB_URI: z
    .string()
    .min(1, "MONGODB_URI is required")
    .refine(
      (value) => value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"),
      "MONGODB_URI must be a MongoDB connection string",
    ),
  ACCESS_PASSWORD: z
    .string()
    .min(32, "ACCESS_PASSWORD must be at least 32 characters")
    .regex(/^\S+$/, "ACCESS_PASSWORD must not contain whitespace"),
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues
    .map(({ path, message }) => `${path.join(".")}: ${message}`)
    .join("; ");
  throw new Error(`Invalid server environment configuration: ${issues}`);
}

export const env = result.data;
