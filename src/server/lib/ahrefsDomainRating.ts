import { env } from "cloudflare:workers";
import { z } from "zod";

/**
 * Ahrefs free Domain Rating lookup. Requires a free APIv3 key
 * (`AHREFS_API_KEY`) — unauthenticated calls now return 403. Results
 * (including "no rating") are cached in KV for a day.
 *
 * Attribution: "Domain Rating by Ahrefs" — https://ahrefs.com/
 * License: http://ahrefs.com/legal/domain-rating-license
 */
const AHREFS_DR_ENDPOINT =
  "https://api.ahrefs.com/v3/public/domain-rating-free";
const CACHE_PREFIX = "ahrefs-dr:";
const CACHE_TTL_SECONDS = 86_400;
const FETCH_TIMEOUT_MS = 5_000;

const ahrefsResponseSchema = z.object({
  domain_rating: z.object({
    domain_rating: z.number().min(0).max(100),
  }),
});

function getAhrefsApiKey(): string | null {
  const key = env.AHREFS_API_KEY?.trim();
  return key ? key : null;
}

/** Cache-first lookup for a single normalized hostname. Returns null when unavailable. */
export async function lookupAhrefsDomainRating(
  domain: string,
  options: { skipCache?: boolean } = {},
): Promise<number | null> {
  const apiKey = getAhrefsApiKey();
  if (!apiKey) return null;

  const cacheKey = `${CACHE_PREFIX}${domain}`;
  if (!options.skipCache) {
    const cached = await env.KV.get(cacheKey);
    if (cached !== null) return parseCachedRating(cached);
  }

  const dr = await fetchDomainRating(domain, apiKey);
  await env.KV.put(cacheKey, JSON.stringify(dr), {
    expirationTtl: CACHE_TTL_SECONDS,
  });
  return dr;
}

async function fetchDomainRating(
  domain: string,
  apiKey: string,
): Promise<number | null> {
  const response = await fetch(
    `${AHREFS_DR_ENDPOINT}?target=${encodeURIComponent(domain)}`,
    {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Authorization: `Bearer ${apiKey}` },
    },
  );
  if (!response.ok) {
    throw new Error(`Ahrefs DR lookup failed with status ${response.status}`);
  }

  const parsed = ahrefsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error("Ahrefs DR lookup returned an unexpected response");
  }

  // Ahrefs returns 200 with DR 0 for domains it has no rating for.
  const dr = parsed.data.domain_rating.domain_rating;
  return dr > 0 ? Math.round(dr) : null;
}

function parseCachedRating(raw: string): number | null {
  try {
    const value: unknown = JSON.parse(raw);
    return typeof value === "number" && value > 0 ? Math.round(value) : null;
  } catch {
    return null;
  }
}
