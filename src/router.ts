// Minimal router: exact path segments plus ":name" parameters, first match wins.
import type { IncomingMessage, ServerResponse } from "node:http";

export interface RequestContext {
  req: IncomingMessage;
  res: ServerResponse;
  params: Record<string, string>;
  query: URLSearchParams;
}

export type Handler = (ctx: RequestContext) => Promise<void> | void;

interface Route {
  method: string;
  segments: string[];
  handler: Handler;
}

export interface RouteMatch {
  handler: Handler;
  params: Record<string, string>;
}

function splitPath(path: string): string[] {
  return path.split("/").filter((segment) => segment.length > 0);
}

function matchSegments(pattern: string[], actual: string[]): Record<string, string> | null {
  if (pattern.length !== actual.length) {
    return null;
  }
  const params: Record<string, string> = {};
  for (let i = 0; i < pattern.length; i++) {
    const expected = pattern[i];
    const received = actual[i];
    if (expected.startsWith(":")) {
      params[expected.slice(1)] = decodeURIComponent(received);
    } else if (expected !== received) {
      return null;
    }
  }
  return params;
}

export class Router {
  private readonly routes: Route[] = [];

  add(method: string, path: string, handler: Handler): void {
    this.routes.push({ method: method.toUpperCase(), segments: splitPath(path), handler });
  }

  match(method: string, pathname: string): RouteMatch | null {
    const actual = splitPath(pathname);
    for (const route of this.routes) {
      if (route.method !== method.toUpperCase()) {
        continue;
      }
      const params = matchSegments(route.segments, actual);
      if (params) {
        return { handler: route.handler, params };
      }
    }
    return null;
  }
}
