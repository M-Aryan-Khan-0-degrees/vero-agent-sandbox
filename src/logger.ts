// Small structured logger that writes one JSON line per event, filtered by LOG_LEVEL.
import { config } from "./config";

type Level = "debug" | "info" | "warn" | "error";
type Fields = Record<string, unknown>;

const LEVEL_ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

function isEnabled(level: Level): boolean {
  const configured = (LEVEL_ORDER as Record<string, number>)[config.logLevel] ?? LEVEL_ORDER.info;
  return LEVEL_ORDER[level] >= configured;
}

function write(level: Level, message: string, fields?: Fields): void {
  if (!isEnabled(level)) {
    return;
  }
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (message: string, fields?: Fields): void => write("debug", message, fields),
  info: (message: string, fields?: Fields): void => write("info", message, fields),
  warn: (message: string, fields?: Fields): void => write("warn", message, fields),
  error: (message: string, fields?: Fields): void => write("error", message, fields),
};
