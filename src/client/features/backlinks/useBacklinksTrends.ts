import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getBacklinksTrends } from "@/serverFunctions/backlinks";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import type { BacklinksSearchState } from "./backlinksPageTypes";

const BACKLINKS_QUERY_STALE_TIME_MS = 5 * 60 * 1000;

function getTrendsErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (getErrorCode(error) === "VALIDATION_ERROR") {
    return "Trend charts need Domain or Subdomains scope.";
  }
  return getStandardErrorMessage(error, "Could not load trend charts.");
}

type UseBacklinksTrendsArgs = {
  projectId: string;
  searchState: Pick<BacklinksSearchState, "target" | "scope">;
};

export function useBacklinksTrends({
  projectId,
  searchState,
}: UseBacklinksTrendsArgs) {
  const queryClient = useQueryClient();
  const { target, scope } = searchState;
  const targetReady = Boolean(target);
  const trendsAvailable = scope === "domain" || scope === "subdomains";
  const queryKey = ["backlinksTrends", projectId, scope, target] as const;

  const [trendsRequested, setTrendsRequested] = useState(
    () => Boolean(queryClient.getQueryData(queryKey)),
  );

  const trendsQuery = useQuery({
    queryKey,
    enabled: targetReady && trendsAvailable && trendsRequested,
    staleTime: BACKLINKS_QUERY_STALE_TIME_MS,
    queryFn: () => getBacklinksTrends({ data: { projectId, target, scope } }),
  });

  const requestTrends = useCallback(() => {
    setTrendsRequested(true);
  }, []);

  return {
    trendsData: trendsQuery.data,
    trendsErrorMessage: getTrendsErrorMessage(trendsQuery.error),
    trendsLoading: trendsRequested && trendsQuery.isFetching,
    trendsRequested,
    requestTrends,
    retryTrends: () => void trendsQuery.refetch(),
  };
}
