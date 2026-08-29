import { describe, expect, it } from "vitest";
import {
  mapDataforseoPathToUsageCategory,
  usageCategoryLabel,
} from "@/shared/dataforseo-usage";

describe("mapDataforseoPathToUsageCategory", () => {
  it("maps API modules from v3 paths", () => {
    expect(
      mapDataforseoPathToUsageCategory(["v3", "backlinks", "summary", "live"]),
    ).toBe("backlinks");
    expect(
      mapDataforseoPathToUsageCategory([
        "v3",
        "dataforseo_labs",
        "google",
        "related_keywords",
        "live",
      ]),
    ).toBe("dataforseo_labs");
    expect(
      mapDataforseoPathToUsageCategory([
        "v3",
        "serp",
        "google",
        "organic",
        "live",
        "regular",
      ]),
    ).toBe("serp");
    expect(
      mapDataforseoPathToUsageCategory([
        "v3",
        "on_page",
        "lighthouse",
        "live",
        "json",
      ]),
    ).toBe("on_page");
    expect(
      mapDataforseoPathToUsageCategory([
        "v3",
        "ai_optimization",
        "llm_mentions",
        "search",
        "live",
      ]),
    ).toBe("ai_optimization");
  });

  it("accepts paths without a v3 prefix", () => {
    expect(mapDataforseoPathToUsageCategory(["backlinks", "summary"])).toBe(
      "backlinks",
    );
  });

  it("falls back to other for unknown modules", () => {
    expect(mapDataforseoPathToUsageCategory(["v3", "merchant", "live"])).toBe(
      "other",
    );
    expect(usageCategoryLabel("merchant")).toBe("Other");
  });
});
