import { createFileRoute, notFound } from "@tanstack/react-router";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { DataforseoUsagePage } from "@/client/features/dataforseo-usage/DataforseoUsagePage";

export const Route = createFileRoute("/_app/dataforseo-usage")({
  beforeLoad: () => {
    if (isHostedClientAuthMode()) {
      throw notFound();
    }
  },
  component: DataforseoUsagePage,
});
