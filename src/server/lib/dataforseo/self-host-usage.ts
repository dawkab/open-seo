import type { BillingCustomerContext } from "@/server/billing/subscription";
import type { CreditFeature } from "@/shared/billing-credit-features";
import { mapDataforseoPathToCreditFeature } from "@/shared/billing-credit-features";
import {
  mapDataforseoPathToUsageCategory,
  type DataforseoUsageStatus,
} from "@/shared/dataforseo-usage";
import {
  isRecord,
  type DataforseoApiCallCost,
} from "@/server/lib/dataforseo/envelope";
import { DataforseoUsageRepository } from "@/server/features/dataforseo-usage/DataforseoUsageRepository";

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function usageContextFromInput(input: unknown): {
  target?: string;
  projectId?: string;
} {
  if (!isRecord(input)) return {};
  return {
    target:
      optionalString(input.target) ??
      optionalString(input.keyword) ??
      optionalString(input.domain),
    projectId: optionalString(input.projectId),
  };
}

/**
 * Persists a self-host DataForSEO spend row. Failures are swallowed so a
 * logging problem never blocks the user's request. fetchUserData / cache hits
 * never call this — only meterDataforseoCall after a real execute().
 */
export async function logSelfHostDataforseoUsage(args: {
  customer: BillingCustomerContext;
  billing: DataforseoApiCallCost;
  status: DataforseoUsageStatus;
  creditFeature?: CreditFeature;
  input?: unknown;
}): Promise<void> {
  try {
    const fromInput = usageContextFromInput(args.input);
    await DataforseoUsageRepository.insert({
      organizationId: args.customer.organizationId,
      projectId: args.customer.projectId ?? fromInput.projectId,
      endpoint: args.billing.path.join("/"),
      category: mapDataforseoPathToUsageCategory(args.billing.path),
      creditFeature:
        args.creditFeature ??
        mapDataforseoPathToCreditFeature(args.billing.path),
      target: fromInput.target,
      cost: args.billing.costUsd,
      resultCount: args.billing.resultCount,
      status: args.status,
    });
  } catch (error) {
    console.error("dataforseo.usage.log-failed", error);
  }
}
