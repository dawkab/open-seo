import { sql } from "drizzle-orm";
import { index, integer, pgTable, real, text } from "drizzle-orm/pg-core";
import { organization } from "./better-auth-schema";

const isoNow = sql`to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

// Keep this definition structurally identical to ../dataforseo-usage.schema.ts.
export const dataforseoUsage = pgTable(
  "dataforseo_usage",
  {
    id: text("id").primaryKey(),
    createdAt: text("created_at").notNull().default(isoNow),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    projectId: text("project_id"),
    endpoint: text("endpoint").notNull(),
    category: text("category").notNull(),
    creditFeature: text("credit_feature"),
    target: text("target"),
    cost: real("cost").notNull(),
    resultCount: integer("result_count"),
    status: text("status").notNull(),
  },
  (table) => [
    index("dataforseo_usage_org_created_idx").on(
      table.organizationId,
      table.createdAt,
    ),
    index("dataforseo_usage_org_category_idx").on(
      table.organizationId,
      table.category,
    ),
    index("dataforseo_usage_org_project_idx").on(
      table.organizationId,
      table.projectId,
    ),
  ],
);
