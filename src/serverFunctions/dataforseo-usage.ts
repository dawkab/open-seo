import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { AppError } from "@/server/lib/errors";
import { isHostedServerAuthMode } from "@/server/lib/runtime-env";
import { requireAuthenticatedContext } from "@/serverFunctions/middleware";
import { DataforseoUsageService } from "@/server/features/dataforseo-usage/DataforseoUsageService";
import { DATAFORSEO_USAGE_CATEGORIES } from "@/shared/dataforseo-usage";

async function assertSelfHostUsageEnabled() {
  if (await isHostedServerAuthMode()) {
    throw new AppError(
      "NOT_FOUND",
      "DataForSEO usage is only available on self-host",
    );
  }
}

const listSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  category: z.enum(DATAFORSEO_USAGE_CATEGORIES).optional(),
  projectId: z.string().min(1).optional(),
});

export const getDataforseoUsageSummary = createServerFn({ method: "POST" })
  .middleware(requireAuthenticatedContext)
  .handler(async ({ context }) => {
    await assertSelfHostUsageEnabled();
    return DataforseoUsageService.getDataforseoUsageSummary(
      context.organizationId,
    );
  });

export const listDataforseoUsage = createServerFn({ method: "POST" })
  .middleware(requireAuthenticatedContext)
  .validator(listSchema)
  .handler(async ({ data, context }) => {
    await assertSelfHostUsageEnabled();
    return DataforseoUsageService.listDataforseoUsage({
      organizationId: context.organizationId,
      from: data.from,
      to: data.to,
      category: data.category,
      projectId: data.projectId,
    });
  });
