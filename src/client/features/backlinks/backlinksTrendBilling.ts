import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { applyBillingMarkupUsd } from "@/shared/billing";

/** One year of daily history rows from backlinks/history/live. */
export const BACKLINK_HISTORY_DAYS = 365;

/**
 * Raw DataForSEO cost for one backlinks/history/live call ($0.024/request +
 * $0.000036/result). Matches web/src/routes/_marketing/pricing.tsx.
 */
export const BACKLINK_HISTORY_RAW_COST_USD =
  0.024 + BACKLINK_HISTORY_DAYS * 0.000036;

/** Hosted customers see the marked-up USD; self-hosted pay DataForSEO directly. */
export function backlinkHistoryCostCents(): number {
  const usd = isHostedClientAuthMode()
    ? applyBillingMarkupUsd(BACKLINK_HISTORY_RAW_COST_USD)
    : BACKLINK_HISTORY_RAW_COST_USD;
  return Math.ceil(usd * 100);
}
