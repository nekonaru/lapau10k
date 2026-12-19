import { timingSafeEqual } from "node:crypto";

/**
 * Vercel cron sends "Authorization: Bearer <CRON_SECRET>".
 * Without a secret the endpoint only works outside production (fail closed).
 */
export function cronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const given = Buffer.from(header);
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
