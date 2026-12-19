type Detail = string | number | boolean | null;

/**
 * Structured security event log. Never pass personal data or secrets:
 * event names, IDs and outcomes only.
 */
export function logSecurityEvent(
  event: string,
  details: Record<string, Detail> = {},
): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...details }));
}
