CREATE TABLE `commercial_promotions` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`risk_batch_id` text,
	`recommendation_key` text NOT NULL,
	`discount_bps` integer NOT NULL,
	`min_margin_bps` integer NOT NULL,
	`starts_on` text NOT NULL,
	`ends_on` text NOT NULL,
	`unit_limit` integer,
	`used_units` integer DEFAULT 0 NOT NULL,
	`status` text NOT NULL,
	`approval_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`snapshot` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`id`) REFERENCES `promotions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`risk_batch_id`) REFERENCES `inventory_batches`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "commercial_discount" CHECK(discount_bps BETWEEN 0 AND 9000 AND typeof(discount_bps)='integer'),
	CONSTRAINT "commercial_margin" CHECK(min_margin_bps BETWEEN 0 AND 9000),
	CONSTRAINT "commercial_window" CHECK(length(starts_on)=10 AND length(ends_on)=10 AND starts_on<=ends_on),
	CONSTRAINT "commercial_units" CHECK(used_units>=0 AND (unit_limit IS NULL OR (unit_limit>0 AND used_units<=unit_limit))),
	CONSTRAINT "commercial_status" CHECK(status IN ('approved','paused')),
	CONSTRAINT "commercial_snapshot" CHECK(json_valid(snapshot))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `commercial_promotions_approval_key_unique` ON `commercial_promotions` (`approval_key`);--> statement-breakpoint
CREATE INDEX `commercial_variant` ON `commercial_promotions` (`variant_id`);--> statement-breakpoint
CREATE TABLE `promotion_redemptions` (
	`sale_item_id` text PRIMARY KEY NOT NULL,
	`promotion_id` text NOT NULL,
	`quantity` integer NOT NULL,
	`normal_price_cents` integer NOT NULL,
	`effective_price_cents` integer NOT NULL,
	`estimated_cost_cents` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`sale_item_id`) REFERENCES `sale_items`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`promotion_id`) REFERENCES `commercial_promotions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "redemption_quantity" CHECK(quantity>0),
	CONSTRAINT "redemption_price" CHECK(normal_price_cents>=effective_price_cents AND effective_price_cents>=0 AND estimated_cost_cents>=0)
);
--> statement-breakpoint
CREATE INDEX `redemption_promotion` ON `promotion_redemptions` (`promotion_id`);--> statement-breakpoint
CREATE TABLE `zero_waste_allocations` (
	`movement_id` text PRIMARY KEY NOT NULL,
	`promotion_id` text NOT NULL,
	`at_risk` integer NOT NULL,
	`expiry_snapshot` text NOT NULL,
	FOREIGN KEY (`movement_id`) REFERENCES `inventory_movements`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`promotion_id`) REFERENCES `commercial_promotions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "allocation_risk" CHECK(at_risk IN (0,1))
);
--> statement-breakpoint
CREATE TABLE `zero_waste_discards` (
	`id` text PRIMARY KEY NOT NULL,
	`movement_id` text NOT NULL,
	`request_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`actor_id` text NOT NULL,
	FOREIGN KEY (`movement_id`) REFERENCES `inventory_movements`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `zero_waste_discards_movement_id_unique` ON `zero_waste_discards` (`movement_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `zero_waste_discards_request_key_unique` ON `zero_waste_discards` (`request_key`);