import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDomainOrganicHistory } from "@/serverFunctions/domain";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import type { ResearchScope } from "@/shared/researchScope";

const HISTORY_STALE_TIME_MS = 5 * 60 * 1000;

/** Display cost when history is not yet in cache (one DFS historical call). */
export const DOMAIN_HISTORY_COST_CENTS = 3;

export type DomainChartId = "traffic" | "positions";

type Args = {
  projectId: string;
  domain: string;
  scope: ResearchScope;
  locationCode: number | undefined;
};

type UnlockState = Record<DomainChartId, boolean>;

/**
 * Organic history charts: peek cache on mount (auto-unlock both when hit),
 * otherwise each chart has its own Generate/Show control. One provider fetch
 * fills shared history; the second chart unlock is free afterward.
 */
export function useDomainOrganicHistory({
  projectId,
  domain,
  scope,
  locationCode,
}: Args) {
  const queryClient = useQueryClient();
  const trimmed = domain.trim();
  const baseKey = [
    "domain-organic-history",
    projectId,
    trimmed,
    scope,
    locationCode,
  ] as const;

  const [generateRequested, setGenerateRequested] = useState(false);
  const [pendingUnlock, setPendingUnlock] = useState<DomainChartId | null>(
    null,
  );
  const [unlocked, setUnlocked] = useState<UnlockState>({
    traffic: false,
    positions: false,
  });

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
  const historyLoaded = history.length > 1;

  // Cache hit (including legacy migrate): both charts were already paid for.
  useEffect(() => {
    if (peekQuery.data && peekQuery.data.history.length > 1) {
      setUnlocked({ traffic: true, positions: true });
      queryClient.setQueryData([...baseKey, "peek"], peekQuery.data);
    }
  }, [baseKey, peekQuery.data, queryClient]);

  // After an explicit Generate, unlock only the chart the user asked for.
  useEffect(() => {
    if (!generateQuery.data || generateQuery.data.history.length <= 1) return;
    queryClient.setQueryData([...baseKey, "peek"], generateQuery.data);
    if (pendingUnlock) {
      setUnlocked((prev) => ({ ...prev, [pendingUnlock]: true }));
      setPendingUnlock(null);
    }
  }, [baseKey, generateQuery.data, pendingUnlock, queryClient]);

  const requestChart = useCallback(
    (chart: DomainChartId) => {
      if (historyLoaded) {
        setUnlocked((prev) => ({ ...prev, [chart]: true }));
        return;
      }
      setPendingUnlock(chart);
      setGenerateRequested(true);
    },
    [historyLoaded],
  );

  const loading =
    peekQuery.isFetching ||
    (generateRequested && generateQuery.isFetching);

  return {
    history,
    historyLoaded,
    fromCache: payload?.fromCache ?? false,
    fetchedAt: payload?.fetchedAt,
    loading,
    errorMessage: (generateQuery.error ?? peekQuery.error)
      ? getStandardErrorMessage(
          generateQuery.error ?? peekQuery.error,
          "Could not load organic history charts.",
        )
      : null,
    trafficUnlocked: unlocked.traffic,
    positionsUnlocked: unlocked.positions,
    requestTraffic: () => requestChart("traffic"),
    requestPositions: () => requestChart("positions"),
  };
}
