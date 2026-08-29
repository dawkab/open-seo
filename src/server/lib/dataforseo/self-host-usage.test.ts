import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.hoisted(() => vi.fn());

vi.mock("@/server/features/dataforseo-usage/DataforseoUsageRepository", () => ({
  DataforseoUsageRepository: {
    insert: insertMock,
  },
}));

import { logSelfHostDataforseoUsage } from "@/server/lib/dataforseo/self-host-usage";

const customer = {
  organizationId: "org_1",
  userId: "user_1",
  userEmail: "a@example.com",
  projectId: "proj_1",
};

describe("logSelfHostDataforseoUsage", () => {
  beforeEach(() => {
    insertMock.mockReset();
    insertMock.mockResolvedValue(undefined);
  });

  it("writes endpoint, category, cost, and status from billing", async () => {
    await logSelfHostDataforseoUsage({
      customer,
      billing: {
        path: ["v3", "backlinks", "summary", "live"],
        costUsd: 0.0123,
        resultCount: 1,
      },
      status: "ok",
      input: { target: "example.com" },
    });

    expect(insertMock).toHaveBeenCalledWith({
      organizationId: "org_1",
      projectId: "proj_1",
      endpoint: "v3/backlinks/summary/live",
      category: "backlinks",
      creditFeature: "backlinks",
      target: "example.com",
      cost: 0.0123,
      resultCount: 1,
      status: "ok",
    });
  });

  it("does not throw when insert fails", async () => {
    insertMock.mockRejectedValue(new Error("db down"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      logSelfHostDataforseoUsage({
        customer,
        billing: { path: ["backlinks", "summary"], costUsd: 0.01 },
        status: "ok",
      }),
    ).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
