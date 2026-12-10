// HTTP server: dispatches requests to the router and turns errors into JSON replies.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { registerAccountRoutes } from "./handlers/accountHandlers";
import { logger } from "./logger";
import { Router } from "./router";
import { registerRoutes } from "./routes";
import { HttpError, sendJson } from "./utils/http";

function respondWithError(res: ServerResponse, error: unknown): void {
  if (error instanceof HttpError) {
    sendJson(res, error.status, { error: error.message });
    return;
  }
  logger.error("unhandled error", { message: error instanceof Error ? error.message : String(error) });
  sendJson(res, 500, { error: "Internal server error" });
}

async function handleRequest(router: Router, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const started = Date.now();
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    const match = router.match(req.method ?? "GET", url.pathname);
    if (!match) {
      throw new HttpError(404, "Route not found");
    }
    await match.handler({ req, res, params: match.params, query: url.searchParams });
  } catch (error) {
    respondWithError(res, error);
  } finally {
    logger.info("request", { method: req.method, url: req.url, status: res.statusCode, ms: Date.now() - started });
  }
}

export function createAppServer(): Server {
  const router = new Router();
  registerRoutes(router);
  registerAccountRoutes(router);
  return createServer((req, res) => {
    void handleRequest(router, req, res);
  });
}
