import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { dataforseoUsage } from "@/db/schema";
import type {
  DataforseoUsageCategory,
  DataforseoUsageStatus,
} from "@/shared/dataforseo-usage";

export type DataforseoUsageRow = typeof dataforseoUsage.$inferSelect;

export type InsertDataforseoUsageInput = {
  organizationId: string;
  projectId?: string | null;
  endpoint: string;
  category: DataforseoUsageCategory;
  creditFeature?: string | null;
  target?: string | null;
  cost: number;
  resultCount?: number | null;
  status: DataforseoUsageStatus;
};

export type ListDataforseoUsageParams = {
  organizationId: string;
  from: string;
  to: string;
  category?: DataforseoUsageCategory;
  projectId?: string;
  limit?: number;
};

async function insert(input: InsertDataforseoUsageInput): Promise<void> {
  await db.insert(dataforseoUsage).values({
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    organizationId: input.organizationId,
    projectId: input.projectId ?? null,
    endpoint: input.endpoint,
    category: input.category,
    creditFeature: input.creditFeature ?? null,
    target: input.target ?? null,
    cost: input.cost,
    resultCount: input.resultCount ?? null,
    status: input.status,
  });
}

async function list(
  params: ListDataforseoUsageParams,
): Promise<DataforseoUsageRow[]> {
  const clauses = [
    eq(dataforseoUsage.organizationId, params.organizationId),
    gte(dataforseoUsage.createdAt, params.from),
    lte(dataforseoUsage.createdAt, params.to),
  ];
  if (params.category) {
    clauses.push(eq(dataforseoUsage.category, params.category));
  }
  if (params.projectId) {
    clauses.push(eq(dataforseoUsage.projectId, params.projectId));
  }

  return db
    .select()
    .from(dataforseoUsage)
    .where(and(...clauses))
    .orderBy(desc(dataforseoUsage.createdAt))
    .limit(params.limit ?? 200);
}

async function listSince(
  organizationId: string,
  fromIso: string,
): Promise<Pick<DataforseoUsageRow, "cost" | "createdAt" | "category">[]> {
  return db
    .select({
      cost: dataforseoUsage.cost,
      createdAt: dataforseoUsage.createdAt,
      category: dataforseoUsage.category,
    })
    .from(dataforseoUsage)
    .where(
      and(
        eq(dataforseoUsage.organizationId, organizationId),
        gte(dataforseoUsage.createdAt, fromIso),
      ),
    );
}

export const DataforseoUsageRepository = {
  insert,
  list,
  listSince,
};
