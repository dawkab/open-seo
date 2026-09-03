import { describe, expect, it, vi, afterEach } from "vitest";
import {
  isCachedAtFresh,
  VISIT_TRIGGERED_CACHE_MAX_AGE_MS,
} from "@/server/lib/cacheFreshness";

describe("isCachedAtFresh", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns true when cached within the max age", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-31T12:00:00Z"));

    expect(
      isCachedAtFresh(
        new Date(Date.now() - VISIT_TRIGGERED_CACHE_MAX_AGE_MS + 60_000).toISOString(),
      ),
    ).toBe(true);
  });

  it("returns false when cached older than the max age", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-31T12:00:00Z"));

    expect(
      isCachedAtFresh(
        new Date(Date.now() - VISIT_TRIGGERED_CACHE_MAX_AGE_MS - 1).toISOString(),
      ),
    ).toBe(false);
  });

  it("returns false for invalid timestamps", () => {
    expect(isCachedAtFresh("not-a-date")).toBe(false);
  });
});
