import { existsSync, readFileSync } from "node:fs";

/**
 * Loads `.env.test` without overriding variables already set in the shell.
 * Playwright does not load env files on its own.
 */
export function loadTestEnv(file = ".env.test"): void {
  if (!existsSync(file)) return;

  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const raw = trimmed.slice(separator + 1).trim();
    const value = raw.replace(/^(['"])(.*)\1$/, "$2");
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

/** App origin used by both the API client and the browser. */
export function baseURL(): string {
  return process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
}
