// Entry point: seeds the demo catalog and users, then starts the HTTP server.
import { config } from "./config";
import { seedDatabase } from "./db/database";
import { logger } from "./logger";
import { createAppServer } from "./server";

function main(): void {
  seedDatabase();
  const server = createAppServer();
  server.listen(config.port, () => logger.info("shop backend listening", { port: config.port }));

  const shutdown = (): void => {
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();
