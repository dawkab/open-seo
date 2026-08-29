CREATE TABLE `dataforseo_usage` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`organization_id` text NOT NULL,
	`project_id` text,
	`endpoint` text NOT NULL,
	`category` text NOT NULL,
	`credit_feature` text,
	`target` text,
	`cost` real NOT NULL,
	`result_count` integer,
	`status` text NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `dataforseo_usage_org_created_idx` ON `dataforseo_usage` (`organization_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `dataforseo_usage_org_category_idx` ON `dataforseo_usage` (`organization_id`,`category`);--> statement-breakpoint
CREATE INDEX `dataforseo_usage_org_project_idx` ON `dataforseo_usage` (`organization_id`,`project_id`);