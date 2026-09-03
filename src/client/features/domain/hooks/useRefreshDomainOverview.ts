import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { getDomainOverview } from "@/serverFunctions/domain";
import type { ResearchScope } from "@/shared/researchScope";

type RefreshInput = {
  projectId: string;
  domain: string;
  scope?: ResearchScope;
  locationCode?: number;
};

/** Force-refresh daily-cached domain overview and update related query caches. */
export function useRefreshDomainOverview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RefreshInput) =>
      getDomainOverview({
        data: {
          projectId: input.projectId,
          domain: input.domain.trim(),
          scope: input.scope,
          locationCode: input.locationCode,
          skipCache: true,
        },
      }),
    onSuccess: (data, input) => {
      void queryClient.invalidateQueries({
        queryKey: ["domain-overview", input.projectId, input.domain.trim()],
      });
      void queryClient.invalidateQueries({
        queryKey: ["dashboardDomainStrength", input.projectId, input.domain],
      });
      // Keep the open view snappy: seed both keys with the fresh payload.
      queryClient.setQueryData(
        [
          "domain-overview",
          input.projectId,
          input.domain.trim(),
          input.scope,
          input.locationCode,
        ],
        data,
      );
      queryClient.setQueryData(
        ["dashboardDomainStrength", input.projectId, input.domain],
        data,
      );
      toast.success("Data refreshed");
    },
    onError: (error) => {
      toast.error(getStandardErrorMessage(error, "Could not refresh data"));
    },
  });
}
