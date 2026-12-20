import path from "node:path";
import { fileURLToPath } from "node:url";

export async function startServer() {
  const { connectDatabase } = await import("./config/database.js");
  await connectDatabase();

  const { default: app } = await import("./app.js");
  const { env } = await import("./config/env.js");

  return app.listen(env.PORT, () => {
    console.log(`DevDesk API listening on port ${env.PORT}`);
  });
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  startServer().catch((error) => {
    console.error(`Failed to start DevDesk API: ${error.message}`);
    process.exitCode = 1;
  });
}
