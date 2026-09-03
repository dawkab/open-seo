import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDomainOrganicHistory } from "@/serverFunctions/domain";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import type { ResearchScope } from "@/shared/researchScope";

const HISTORY_STALE_TIME_MS = 5 * 60 * 1000;

/** Display cost for generating yearly organic charts (self-host). */
export const DOMAIN_HISTORY_COST_CENTS = 3;

type Args = {
  projectId: string;
  domain: string;
  scope: ResearchScope;
  locationCode: number | undefined;
};

/**
 * Organic history charts: peek cache on mount (show if already fetched),
 * otherwise stay locked until the user generates.
 */
export function useDomainOrganicHistory({
  projectId,
  domain,
  scope,
  locationCode,
}: Args) {
  const trimmed = domain.trim();
  const baseKey = [
    "domain-organic-history",
    projectId,
    trimmed,
    scope,
    locationCode,
  ] as const;

  const [generateRequested, setGenerateRequested] = useState(false);

  const peekQuery = useQuery({
    queryKey: [...baseKey, "peek"] as const,
    enabled: trimmed !== "",
    staleTime: HISTORY_STALE_TIME_MS,
    queryFn: () =>
      getDomainOrganicHistory({
        data: {
          projectId,
          domain: trimmed,
          scope,
          locationCode,
          generate: false,
        },
      }),
  });

  const generateQuery = useQuery({
    queryKey: [...baseKey, "generate"] as const,
    enabled: trimmed !== "" && generateRequested,
    staleTime: HISTORY_STALE_TIME_MS,
    queryFn: () =>
      getDomainOrganicHistory({
        data: {
          projectId,
          domain: trimmed,
          scope,
          locationCode,
          generate: true,
        },
      }),
  });

  const payload = generateQuery.data ?? peekQuery.data ?? null;
  const history = payload?.history ?? [];
  const hasCharts = history.length > 1;

  const requestHistory = useCallback(() => {
    setGenerateRequested(true);
  }, []);

  return {
    history,
    hasCharts,
    fromCache: payload?.fromCache ?? false,
    fetchedAt: payload?.fetchedAt,
    loading:
      peekQuery.isFetching ||
      (generateRequested && generateQuery.isFetching),
    errorMessage: (generateQuery.error ?? peekQuery.error)
      ? getStandardErrorMessage(
          generateQuery.error ?? peekQuery.error,
          "Could not load organic history charts.",
        )
      : null,
    generateRequested,
    requestHistory,
  };
}
