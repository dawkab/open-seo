/** Visit-triggered provider cache: refresh only when a page loads stale data. */
export const VISIT_TRIGGERED_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const VISIT_TRIGGERED_CACHE_TTL_SECONDS =
  VISIT_TRIGGERED_CACHE_MAX_AGE_MS / 1000;

/** True when `cachedAtIso` is younger than `maxAgeMs` (default 24h). */
export function isCachedAtFresh(
  cachedAtIso: string,
  maxAgeMs: number = VISIT_TRIGGERED_CACHE_MAX_AGE_MS,
): boolean {
  const cachedMs = Date.parse(cachedAtIso);
  if (Number.isNaN(cachedMs)) return false;
  return Date.now() - cachedMs < maxAgeMs;
}
