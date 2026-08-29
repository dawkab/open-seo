CREATE TABLE "dataforseo_usage" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" text DEFAULT to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') NOT NULL,
	"organization_id" text NOT NULL,
	"project_id" text,
	"endpoint" text NOT NULL,
	"category" text NOT NULL,
	"credit_feature" text,
	"target" text,
	"cost" real NOT NULL,
	"result_count" integer,
	"status" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dataforseo_usage" ADD CONSTRAINT "dataforseo_usage_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dataforseo_usage_org_created_idx" ON "dataforseo_usage" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "dataforseo_usage_org_category_idx" ON "dataforseo_usage" USING btree ("organization_id","category");--> statement-breakpoint
CREATE INDEX "dataforseo_usage_org_project_idx" ON "dataforseo_usage" USING btree ("organization_id","project_id");