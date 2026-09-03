import { describe, expect, it } from "vitest";
import {
  mapHistoricalRankItems,
  monthsAgoDate,
  organicPositionBuckets,
} from "@/server/features/domain/services/organicPositionBuckets";

describe("organicPositionBuckets", () => {
  it("sums cumulative Top 3 / 10 / 50 / 100 from DataForSEO buckets", () => {
    expect(
      organicPositionBuckets({
        pos_1: 10,
        pos_2_3: 20,
        pos_4_10: 30,
        pos_11_20: 5,
        pos_21_30: 5,
        pos_31_40: 5,
        pos_41_50: 5,
        pos_51_60: 1,
        pos_61_70: 1,
        pos_71_80: 1,
        pos_81_90: 1,
        pos_91_100: 1,
        count: 85,
      }),
    ).toEqual({
      top3: 30,
      top10: 60,
      top50: 80,
      top100: 85,
    });
  });

  it("returns null when organic metrics are missing", () => {
    expect(organicPositionBuckets(null)).toBeNull();
    expect(organicPositionBuckets(undefined)).toBeNull();
    expect(organicPositionBuckets({})).toBeNull();
  });
});

describe("mapHistoricalRankItems", () => {
  it("maps monthly history into chart points sorted ascending", () => {
    const points = mapHistoricalRankItems([
      {
        year: 2026,
        month: 2,
        metrics: {
          organic: {
            etv: 100.4,
            count: 40,
            pos_1: 5,
            pos_2_3: 5,
            pos_4_10: 10,
            pos_11_20: 10,
            pos_21_30: 5,
            pos_31_40: 0,
            pos_41_50: 0,
            pos_51_60: 5,
          },
        },
      },
      {
        year: 2026,
        month: 1,
        metrics: {
          organic: {
            etv: 80,
            count: 30,
            pos_1: 3,
            pos_2_3: 3,
            pos_4_10: 8,
            pos_11_20: 8,
            pos_21_30: 4,
            pos_31_40: 2,
            pos_41_50: 0,
            pos_51_60: 2,
          },
        },
      },
    ]);

    expect(points).toEqual([
      {
        monthKey: "2026-01",
        label: "Jan 2026",
        traffic: 80,
        keywords: 30,
        pos1to3: 6,
        pos4to10: 8,
        pos11to20: 8,
        pos21to50: 6,
        pos51plus: 2,
      },
      {
        monthKey: "2026-02",
        label: "Feb 2026",
        traffic: 100,
        keywords: 40,
        pos1to3: 10,
        pos4to10: 10,
        pos11to20: 10,
        pos21to50: 5,
        pos51plus: 5,
      },
    ]);
  });
});

describe("monthsAgoDate", () => {
  it("returns the first day of the month N months ago", () => {
    expect(monthsAgoDate(11, new Date("2026-08-31T12:00:00Z"))).toBe(
      "2025-09-01",
    );
  });
});
