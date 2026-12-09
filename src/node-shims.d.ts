// Minimal declarations for the Node.js APIs this service uses, so the project builds without @types/node.
// Delete this file if you add @types/node as a dev dependency.

type BufferEncoding = "utf8" | "hex" | "base64" | "base64url";

interface Buffer extends Uint8Array {
  toString(encoding?: BufferEncoding): string;
}

declare const Buffer: {
  from(data: string, encoding?: BufferEncoding): Buffer;
  concat(chunks: readonly Uint8Array[]): Buffer;
};

declare const process: {
  env: Record<string, string | undefined>;
  on(event: "SIGINT" | "SIGTERM", listener: () => void): void;
  exit(code?: number): never;
};

declare const console: {
  log(...args: unknown[]): void;
  error(...args: unknown[]): void;
};

declare function setTimeout(handler: () => void, ms?: number): unknown;

declare class URLSearchParams {
  get(name: string): string | null;
}

declare class URL {
  constructor(input: string, base?: string);
  readonly pathname: string;
  readonly searchParams: URLSearchParams;
}

declare module "node:http" {
  export interface IncomingMessage {
    method?: string;
    url?: string;
    headers: Record<string, string | string[] | undefined>;
    on(event: "data", listener: (chunk: Uint8Array) => void): this;
    on(event: "end", listener: () => void): this;
    on(event: "error", listener: (error: Error) => void): this;
  }

  export interface ServerResponse {
    statusCode: number;
    setHeader(name: string, value: string): this;
    end(body?: string): this;
  }

  export interface Server {
    listen(port: number, listener?: () => void): this;
    close(callback?: (error?: Error) => void): this;
  }

  export function createServer(handler: (req: IncomingMessage, res: ServerResponse) => void): Server;
}

declare module "node:crypto" {
  export function randomUUID(): string;
  export function randomBytes(size: number): Buffer;
  export function scryptSync(password: string, salt: string, keyLength: number): Buffer;
  export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;

  export interface Hmac {
    update(data: string): Hmac;
    digest(encoding: "hex" | "base64url"): string;
  }

  export function createHmac(algorithm: string, key: string): Hmac;
}
