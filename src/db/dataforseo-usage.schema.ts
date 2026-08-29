import { sql } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { organization } from "./better-auth-schema";

/**
 * Self-host log of actual DataForSEO API spend. Hosted/Autumn billing does not
 * write here — only meterDataforseoCall in local_noauth mode.
 *
 * project_id is nullable and has no FK: callers often lack a project, and a
 * stale id must not fail the metered request or wipe cost history.
 */
export const dataforseoUsage = sqliteTable(
  "dataforseo_usage",
  {
    id: text("id").primaryKey(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(current_timestamp)`),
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
