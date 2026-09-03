/** Matches server visit-triggered provider caches (Domain Overview, Backlinks). */
export const VISIT_TRIGGERED_STALE_TIME_MS = 24 * 60 * 60 * 1000;

export const visitTriggeredQueryOptions = {
  staleTime: VISIT_TRIGGERED_STALE_TIME_MS,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;
