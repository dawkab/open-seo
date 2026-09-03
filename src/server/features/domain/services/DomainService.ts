import { waitUntil } from "cloudflare:workers";
import { buildCacheKey, getCached, setCached } from "@/server/lib/r2-cache";
import {
  isCachedAtFresh,
  VISIT_TRIGGERED_CACHE_TTL_SECONDS,
} from "@/server/lib/cacheFreshness";
import { z } from "zod";
import type { BillingCustomerContext } from "@/server/billing/subscription";
import type { CreditFeature } from "@/shared/billing-credit-features";
import { createDataforseoClient } from "@/server/lib/dataforseo";
import { buildRankedKeywordsScopeFilter } from "@/server/lib/dataforseo/researchScopeFilters";
import { joinClauses } from "@/server/lib/dataforseo/filters";
import { parseResearchTargetOrThrow } from "@/server/lib/domainUtils";
import { lookupAhrefsDomainRating } from "@/server/lib/ahrefsDomainRating";
import type { ResearchScope } from "@/shared/researchScope";
import { mapKeywordItem } from "@/server/features/domain/services/domainKeywordMapper";
import { getKeywordsPage } from "@/server/features/domain/services/domainKeywordsPage";
import { getPagesPage } from "@/server/features/domain/services/domainPagesPage";
import {
  mapHistoricalRankItems,
  monthsAgoDate,
  organicPositionBuckets,
  type OrganicHistoryPoint,
} from "@/server/features/domain/services/organicPositionBuckets";

type MeteringOverrides = {
  creditFeature?: CreditFeature;
};

/** Visit-triggered: refresh when Dashboard / Domain Overview loads stale data. */
const DOMAIN_OVERVIEW_TTL_SECONDS = VISIT_TRIGGERED_CACHE_TTL_SECONDS;

const historyPointSchema = z.object({
  monthKey: z.string(),
  label: z.string(),
  traffic: z.number(),
  keywords: z.number(),
  pos1to3: z.number(),
  pos4to10: z.number(),
  pos11to20: z.number(),
  pos21to50: z.number(),
  pos51plus: z.number(),
});

const domainOverviewResultSchema = z.object({
  domain: z.string(),
  organicTraffic: z.number().nullable(),
  organicKeywords: z.number().nullable(),
  trafficValue: z.number().nullable(),
  domainRating: z.number().nullable(),
  domainRank: z.number().nullable(),
  backlinks: z.number().nullable(),
  referringDomains: z.number().nullable(),
  top3Keywords: z.number().nullable(),
  top10Keywords: z.number().nullable(),
  top50Keywords: z.number().nullable(),
  top100Keywords: z.number().nullable(),
  hasData: z.boolean(),
  fetchedAt: z.string(),
});

const domainHistoryResultSchema = z.object({
  domain: z.string(),
  history: z.array(historyPointSchema),
  fetchedAt: z.string(),
});

type DomainOverviewResult = z.infer<typeof domainOverviewResultSchema> & {
  scope: ResearchScope;
  displayTarget: string;
};

type DomainHistoryResult = z.infer<typeof domainHistoryResultSchema> & {
  scope: ResearchScope;
  displayTarget: string;
  /** True when this payload came from cache without a provider call. */
  fromCache: boolean;
};

function overviewCacheKey(input: {
  organizationId: string;
  projectId: string;
  domain: string;
  locationCode: number;
  languageCode: string;
}) {
  return buildCacheKey("domain:overview:v5", {
    organizationId: input.organizationId,
    projectId: input.projectId,
    domain: input.domain,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
  });
}

function historyCacheKey(input: {
  organizationId: string;
  projectId: string;
  domain: string;
  locationCode: number;
  languageCode: string;
}) {
  return buildCacheKey("domain:organic-history:v1", {
    organizationId: input.organizationId,
    projectId: input.projectId,
    domain: input.domain,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
  });
}

async function getOverview(
  input: {
    projectId: string;
    domain: string;
    scope?: ResearchScope;
    locationCode: number;
    languageCode: string;
    skipCache?: boolean;
  },
  billingCustomer: BillingCustomerContext,
  metering: MeteringOverrides = {},
): Promise<DomainOverviewResult> {
  const target = parseResearchTargetOrThrow(input.domain, input.scope);
  const domain = target.hostname;

  const cacheKey = await overviewCacheKey({
    organizationId: billingCustomer.organizationId,
    projectId: input.projectId,
    domain,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
  });

  if (!input.skipCache) {
    const cachedRaw = await getCached(cacheKey);
    const cached = domainOverviewResultSchema.safeParse(cachedRaw);
    if (
      cached.success &&
      cached.data.hasData &&
      isCachedAtFresh(cached.data.fetchedAt)
    ) {
      return {
        ...cached.data,
        scope: target.scope,
        displayTarget: target.display,
      };
    }
  }

  const nowIso = new Date().toISOString();
  const dataforseo = createDataforseoClient(billingCustomer);

  const [metricsSettled, backlinksSettled, drSettled] = await Promise.all([
    dataforseo.domain.rankOverview({
      target: domain,
      locationCode: input.locationCode,
      languageCode: input.languageCode,
      ...metering,
    }),
    dataforseo.backlinks
      .summary({ target: domain, includeSubdomains: true })
      .catch((error: unknown) => {
        console.error("domain.overview.backlinks-summary failed:", error);
        return null;
      }),
    lookupAhrefsDomainRating(domain, {
      skipCache: input.skipCache,
    }).catch((error: unknown) => {
      console.error("domain.overview.ahrefs-dr failed:", error);
      return null;
    }),
  ]);

  const metrics = metricsSettled[0];
  const organic = metrics?.metrics?.organic as
    | Record<string, unknown>
    | null
    | undefined;

  const organicTraffic =
    organic?.etv != null && typeof organic.etv === "number"
      ? Math.round(organic.etv)
      : null;
  const organicKeywords =
    organic?.count != null && typeof organic.count === "number"
      ? Math.round(organic.count)
      : null;
  const trafficValue =
    organic?.estimated_paid_traffic_cost != null &&
    typeof organic.estimated_paid_traffic_cost === "number"
      ? Math.round(organic.estimated_paid_traffic_cost)
      : null;

  const buckets = organicPositionBuckets(organic);
  const backlinksSummary = backlinksSettled;
  const domainRating = drSettled;
  const domainRank =
    backlinksSummary?.rank != null && Number.isFinite(backlinksSummary.rank)
      ? Math.round(backlinksSummary.rank)
      : null;

  const stored: z.infer<typeof domainOverviewResultSchema> = {
    domain,
    organicTraffic,
    organicKeywords,
    trafficValue,
    domainRating,
    domainRank,
    backlinks: backlinksSummary?.backlinks ?? null,
    referringDomains: backlinksSummary?.referring_domains ?? null,
    top3Keywords: buckets?.top3 ?? null,
    top10Keywords: buckets?.top10 ?? null,
    top50Keywords: buckets?.top50 ?? null,
    top100Keywords: buckets?.top100 ?? null,
    hasData: organicKeywords != null && organicKeywords > 0,
    fetchedAt: nowIso,
  };

  if (stored.hasData) {
    const write = setCached(
      cacheKey,
      stored,
      DOMAIN_OVERVIEW_TTL_SECONDS,
    ).catch((error) => {
      console.error("domain.overview.cache-write failed:", error);
    });
    if (input.skipCache) {
      await write;
    } else {
      waitUntil(write);
    }
  }

  return { ...stored, scope: target.scope, displayTarget: target.display };
}

/**
 * Yearly organic traffic + position buckets. Cache-first: without `generate`,
 * returns cached history only (or null). With `generate`, fetches from
 * DataForSEO when the cache is missing/stale.
 */
async function getOrganicHistory(
  input: {
    projectId: string;
    domain: string;
    scope?: ResearchScope;
    locationCode: number;
    languageCode: string;
    /** When false/undefined, only return a fresh cache hit (no provider call). */
    generate?: boolean;
    skipCache?: boolean;
  },
  billingCustomer: BillingCustomerContext,
  metering: MeteringOverrides = {},
): Promise<DomainHistoryResult | null> {
  const target = parseResearchTargetOrThrow(input.domain, input.scope);
  const domain = target.hostname;

  const cacheKey = await historyCacheKey({
    organizationId: billingCustomer.organizationId,
    projectId: input.projectId,
    domain,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
  });

  if (!input.skipCache) {
    const cachedRaw = await getCached(cacheKey);
    const cached = domainHistoryResultSchema.safeParse(cachedRaw);
    if (
      cached.success &&
      cached.data.history.length > 1 &&
      isCachedAtFresh(cached.data.fetchedAt)
    ) {
      return {
        ...cached.data,
        scope: target.scope,
        displayTarget: target.display,
        fromCache: true,
      };
    }

    // Pre-split deployments stored history inside domain:overview:v4.
    // Rehydrate so previously paid Lumirea/etc. charts unlock without a click.
    const legacyOverviewKey = await buildCacheKey("domain:overview:v4", {
      organizationId: billingCustomer.organizationId,
      projectId: input.projectId,
      domain,
      locationCode: input.locationCode,
      languageCode: input.languageCode,
    });
    const legacyRaw = await getCached(legacyOverviewKey);
    const legacy = z
      .object({
        history: z.array(historyPointSchema).optional(),
        fetchedAt: z.string().optional(),
      })
      .safeParse(legacyRaw);
    if (
      legacy.success &&
      legacy.data.history &&
      legacy.data.history.length > 1 &&
      (!legacy.data.fetchedAt || isCachedAtFresh(legacy.data.fetchedAt))
    ) {
      const migrated: z.infer<typeof domainHistoryResultSchema> = {
        domain,
        history: legacy.data.history,
        fetchedAt: legacy.data.fetchedAt ?? new Date().toISOString(),
      };
      waitUntil(
        setCached(cacheKey, migrated, DOMAIN_OVERVIEW_TTL_SECONDS).catch(
          (error) => {
            console.error(
              "domain.organic-history.legacy-migrate failed:",
              error,
            );
          },
        ),
      );
      return {
        ...migrated,
        scope: target.scope,
        displayTarget: target.display,
        fromCache: true,
      };
    }
  }

  if (!input.generate && !input.skipCache) {
    return null;
  }

  const dataforseo = createDataforseoClient(billingCustomer);
  const historyItems = await dataforseo.domain.historicalRankOverview({
    target: domain,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
    dateFrom: monthsAgoDate(11),
    ...metering,
  });

  const history: OrganicHistoryPoint[] = mapHistoricalRankItems(
    historyItems.map((item) => ({
      year: item.year,
      month: item.month,
      metrics: item.metrics
        ? {
            organic: item.metrics.organic as
              | Record<string, unknown>
              | null
              | undefined,
          }
        : null,
    })),
  );

  if (history.length <= 1) {
    return {
      domain,
      history,
      fetchedAt: new Date().toISOString(),
      scope: target.scope,
      displayTarget: target.display,
      fromCache: false,
    };
  }

  const stored: z.infer<typeof domainHistoryResultSchema> = {
    domain,
    history,
    fetchedAt: new Date().toISOString(),
  };

  await setCached(cacheKey, stored, DOMAIN_OVERVIEW_TTL_SECONDS).catch(
    (error) => {
      console.error("domain.organic-history.cache-write failed:", error);
    },
  );

  return {
    ...stored,
    scope: target.scope,
    displayTarget: target.display,
    fromCache: false,
  };
}

async function getSuggestedKeywords(
  input: {
    domain: string;
    scope?: ResearchScope;
    locationCode: number;
    languageCode: string;
    organizationId: string;
    projectId: string;
  },
  billingCustomer: BillingCustomerContext,
  metering: MeteringOverrides = {},
): Promise<
  Array<{
    keyword: string;
    position: number | null;
    searchVolume: number | null;
    traffic: number | null;
    cpc: number | null;
    keywordDifficulty: number | null;
  }>
> {
  const target = parseResearchTargetOrThrow(input.domain, input.scope);
  const scopeFilter = buildRankedKeywordsScopeFilter(target);

  const cacheKey = await buildCacheKey("domain:keyword-suggestions", {
    organizationId: billingCustomer.organizationId,
    projectId: input.projectId,
    domain: target.hostname,
    scope: target.scope,
    path: target.path,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
  });

  const cachedRaw = await getCached(cacheKey);
  const cached = z
    .array(
      z.object({
        keyword: z.string(),
        position: z.number().nullable(),
        searchVolume: z.number().nullable(),
        traffic: z.number().nullable(),
        cpc: z.number().nullable(),
        keywordDifficulty: z.number().nullable(),
      }),
    )
    .safeParse(cachedRaw);
  if (cached.success && cached.data.length > 0) {
    return cached.data;
  }

  const dataforseo = createDataforseoClient(billingCustomer);

  const rankedKeywordsResponse = await dataforseo.domain.rankedKeywords({
    target: target.hostname,
    locationCode: input.locationCode,
    languageCode: input.languageCode,
    limit: 100,
    orderBy: ["ranked_serp_element.serp_item.etv,desc"],
    filters:
      scopeFilter.clauses.length > 0
        ? joinClauses(scopeFilter.clauses, "and")
        : undefined,
    ...metering,
  });

  const keywords = rankedKeywordsResponse.items
    .map((item) => mapKeywordItem(item))
    .filter(
      (item): item is NonNullable<ReturnType<typeof mapKeywordItem>> =>
        item != null,
    )
    .map((item) => ({
      keyword: item.keyword,
      position: item.position,
      searchVolume: item.searchVolume,
      traffic: item.traffic,
      cpc: item.cpc,
      keywordDifficulty: item.keywordDifficulty,
    }));

  if (keywords.length > 0) {
    waitUntil(
      setCached(cacheKey, keywords, DOMAIN_OVERVIEW_TTL_SECONDS).catch(
        (error) => {
          console.error(
            "domain.keyword-suggestions.cache-write failed:",
            error,
          );
        },
      ),
    );
  }

  return keywords;
}

export const DomainService = {
  getOverview,
  getOrganicHistory,
  getSuggestedKeywords,
  getKeywordsPage,
  getPagesPage,
} as const;
