import { parseResearchTarget } from "@/shared/researchScope";

export function getFixtureOverview(domain: string) {
  const parsed = parseResearchTarget(domain);
  const target = parsed.ok ? parsed.target : null;
  return {
    domain: target?.hostname ?? domain,
    scope: target?.scope ?? "domain",
    displayTarget: target?.display ?? domain,
    organicTraffic: 373,
    organicKeywords: 307,
    trafficValue: 420,
    domainRating: 26,
    domainRank: 28,
    backlinks: 269,
    referringDomains: 32,
    top3Keywords: 119,
    top10Keywords: 180,
    top50Keywords: 250,
    top100Keywords: 307,
    hasData: true,
    fetchedAt: "2026-05-19T00:00:00.000Z",
  };
}

export function getFixtureOrganicHistory(domain: string) {
  const overview = getFixtureOverview(domain);
  return {
    domain: overview.domain,
    history: [
      {
        monthKey: "2025-06",
        label: "Jun 2025",
        traffic: 280,
        keywords: 250,
        pos1to3: 90,
        pos4to10: 50,
        pos11to20: 40,
        pos21to50: 40,
        pos51plus: 30,
      },
      {
        monthKey: "2025-07",
        label: "Jul 2025",
        traffic: 310,
        keywords: 270,
        pos1to3: 100,
        pos4to10: 55,
        pos11to20: 45,
        pos21to50: 40,
        pos51plus: 30,
      },
      {
        monthKey: "2025-08",
        label: "Aug 2025",
        traffic: 373,
        keywords: 307,
        pos1to3: 119,
        pos4to10: 61,
        pos11to20: 50,
        pos21to50: 40,
        pos51plus: 37,
      },
    ],
    fetchedAt: "2026-05-19T00:00:00.000Z",
    scope: overview.scope,
    displayTarget: overview.displayTarget,
    fromCache: true,
  };
}

export function getFixturePagesPage(data: {
  domain: string;
  page: number;
  pageSize: number;
}) {
  const rows = [
    ["/section-a/page-001", 179, 34],
    ["/section-a/page-002", 63, 9],
    ["/section-b/page-003", 23, 25],
    ["/section-b/page-004", 19, 16],
    ["/section-b/page-005", 17, 12],
    ["/section-c/page-006", 8, 7],
    ["/section-c/page-007", 8, 11],
    ["/guides/topic-008", 3, 10],
    ["/guides/topic-009", 3, 11],
    ["/guides/topic-010", 3, 7],
    ["/guides/topic-011", 3, 6],
    ["/guides/topic-012", 2, 5],
  ];
  const pages = rows.map(([path, traffic, keywords]) => ({
    page: `https://${data.domain}${path}`,
    relativePath: String(path),
    organicTraffic: Number(traffic),
    keywords: Number(keywords),
  }));

  return {
    domain: data.domain,
    page: data.page,
    pageSize: data.pageSize,
    totalCount: 66,
    hasMore: data.page * data.pageSize < 66,
    pages,
    fetchedAt: "2026-05-19T00:00:00.000Z",
  };
}

export function getFixtureKeywordsPage(data: {
  domain: string;
  page: number;
  pageSize: number;
}) {
  const rows = [
    ["primary sample query", 1, 4_400, 86, 0.61, 18],
    ["secondary sample query", 2, 3_600, 74, 0.82, 24],
    ["tertiary sample query", 1, 1_900, 51, 0.44, 21],
    ["sample comparison term", 3, 1_600, 39, 0.52, 28],
    ["sample evaluation term", 4, 1_300, 31, 0.49, 25],
    ["sample reference term", 5, 1_100, 24, 0.37, 19],
  ];
  const keywords = rows.map(
    ([keyword, position, searchVolume, traffic, cpc, keywordDifficulty]) => ({
      keyword: String(keyword),
      position: Number(position),
      searchVolume: Number(searchVolume),
      traffic: Number(traffic),
      cpc: Number(cpc),
      url: `https://${data.domain}/section-a/page-001`,
      relativeUrl: "/section-a/page-001",
      keywordDifficulty: Number(keywordDifficulty),
    }),
  );

  return {
    domain: data.domain,
    page: data.page,
    pageSize: data.pageSize,
    totalCount: 307,
    hasMore: data.page * data.pageSize < 307,
    keywords,
    fetchedAt: "2026-05-19T00:00:00.000Z",
  };
}
