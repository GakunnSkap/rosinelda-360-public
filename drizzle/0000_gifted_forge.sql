CREATE TABLE `audit_events` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text,
	`action` text NOT NULL,
	`entity_id` text NOT NULL,
	`details` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "audit_json" CHECK(json_valid(details))
);
--> statement-breakpoint
CREATE INDEX `audit_date` ON `audit_events` (`created_at`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE TABLE `ingredients` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`unit` text NOT NULL,
	`minimum_units` integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ingredient_unit" CHECK(unit IN ('g','ml','unit')),
	CONSTRAINT "minimum_integer" CHECK(typeof(minimum_units) = 'integer' AND minimum_units BETWEEN 0 AND 2147483647)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ingredients_name_unique` ON `ingredients` (`name`);--> statement-breakpoint
CREATE TABLE `inventory_batches` (
	`id` text PRIMARY KEY NOT NULL,
	`ingredient_id` text NOT NULL,
	`label` text NOT NULL,
	`expires_on` text NOT NULL,
	`remaining_units` integer NOT NULL,
	`unit_cost_cents` integer NOT NULL,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "stock_integer" CHECK(typeof(remaining_units) = 'integer' AND remaining_units BETWEEN 0 AND 2147483647),
	CONSTRAINT "cost_integer" CHECK(typeof(unit_cost_cents) = 'integer' AND unit_cost_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "expiry_format" CHECK(length(expires_on)=10 AND expires_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')
);
--> statement-breakpoint
CREATE INDEX `batches_fefo` ON `inventory_batches` (`ingredient_id`,`expires_on`);--> statement-breakpoint
CREATE TABLE `inventory_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`batch_id` text NOT NULL,
	`sale_item_id` text,
	`source_movement_id` text,
	`kind` text NOT NULL,
	`delta_units` integer NOT NULL,
	`unit_cost_cents` integer NOT NULL,
	`ingredient_name` text NOT NULL,
	`unit` text NOT NULL,
	`reason` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`batch_id`) REFERENCES `inventory_batches`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sale_item_id`) REFERENCES `sale_items`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`source_movement_id`) REFERENCES `inventory_movements`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "movement_delta" CHECK(typeof(delta_units)='integer' AND delta_units<>0 AND abs(delta_units)<=2147483647),
	CONSTRAINT "movement_kind" CHECK((kind='sale' AND delta_units<0 AND sale_item_id IS NOT NULL AND source_movement_id IS NULL) OR (kind='restore' AND delta_units>0 AND sale_item_id IS NOT NULL AND source_movement_id IS NOT NULL) OR (kind='intake' AND delta_units>0 AND sale_item_id IS NULL AND source_movement_id IS NULL) OR (kind='adjustment' AND sale_item_id IS NULL AND source_movement_id IS NULL)),
	CONSTRAINT "movement_cost" CHECK(typeof(unit_cost_cents) = 'integer' AND unit_cost_cents BETWEEN 0 AND 2147483647)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `inventory_movements_source_movement_id_unique` ON `inventory_movements` (`source_movement_id`);--> statement-breakpoint
CREATE INDEX `movements_batch` ON `inventory_movements` (`batch_id`);--> statement-breakpoint
CREATE INDEX `movements_item` ON `inventory_movements` (`sale_item_id`);--> statement-breakpoint
CREATE TABLE `invoice_sequences` (
	`id` text PRIMARY KEY NOT NULL,
	`next_number` integer NOT NULL,
	CONSTRAINT "sequence_positive" CHECK(typeof(next_number)='integer' AND next_number BETWEEN 1 AND 2147483647)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text NOT NULL,
	`payment_id` text NOT NULL,
	`number` integer NOT NULL,
	`status` text NOT NULL,
	`issued_at` text NOT NULL,
	`voided_at` text,
	`void_reason` text,
	`void_key` text,
	`voided_by` text,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payment_id`) REFERENCES `payment_attempts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`voided_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "invoice_number" CHECK(typeof(number)='integer' AND number>0),
	CONSTRAINT "invoice_status" CHECK(status IN ('issued','void')),
	CONSTRAINT "invoice_void_reason" CHECK((status='issued' AND void_reason IS NULL AND void_key IS NULL AND voided_at IS NULL AND voided_by IS NULL) OR (status='void' AND length(trim(void_reason))>=3 AND void_key IS NOT NULL AND voided_at IS NOT NULL AND voided_by IS NOT NULL))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_sale_id_unique` ON `invoices` (`sale_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_payment_id_unique` ON `invoices` (`payment_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_number_unique` ON `invoices` (`number`);--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_void_key_unique` ON `invoices` (`void_key`);--> statement-breakpoint
CREATE TABLE `login_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`failures` integer NOT NULL,
	`blocked_until` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `payment_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text NOT NULL,
	`idempotency_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`method` text NOT NULL,
	`status` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`tendered_cents` integer,
	`change_cents` integer,
	`reference` text,
	`reason` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "payment_method" CHECK(method IN ('cash','card','transfer')),
	CONSTRAINT "payment_status" CHECK(status IN ('approved','rejected')),
	CONSTRAINT "payment_amount" CHECK(typeof(amount_cents) = 'integer' AND amount_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "payment_tender" CHECK(tendered_cents IS NULL OR (typeof(tendered_cents)='integer' AND tendered_cents BETWEEN 0 AND 2147483647)),
	CONSTRAINT "payment_change" CHECK(change_cents IS NULL OR (typeof(change_cents)='integer' AND change_cents>=0))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `payment_attempts_idempotency_key_unique` ON `payment_attempts` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `attempts_sale` ON `payment_attempts` (`sale_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `one_approved_payment` ON `payment_attempts` (`sale_id`) WHERE status='approved';--> statement-breakpoint
CREATE TABLE `product_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`name` text NOT NULL,
	`price_cents` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "price_integer" CHECK(typeof(price_cents) = 'integer' AND price_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "variant_active" CHECK(active IN (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variant_name` ON `product_variants` (`product_id`,`name`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text NOT NULL,
	`name` text NOT NULL,
	`image_url` text,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "products_active" CHECK(active IN (0,1))
);
--> statement-breakpoint
CREATE INDEX `products_category` ON `products` (`category_id`);--> statement-breakpoint
CREATE TABLE `promotion_products` (
	`id` text PRIMARY KEY NOT NULL,
	`promotion_id` text NOT NULL,
	`product_id` text NOT NULL,
	FOREIGN KEY (`promotion_id`) REFERENCES `promotions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `promotion_product` ON `promotion_products` (`promotion_id`,`product_id`);--> statement-breakpoint
CREATE TABLE `promotions` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	CONSTRAINT "promotion_active" CHECK(active IN (0,1))
);
--> statement-breakpoint
CREATE TABLE `recipes` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`ingredient_id` text NOT NULL,
	`units` integer NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recipe_positive" CHECK(typeof(units)='integer' AND units BETWEEN 1 AND 1000000)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_ingredient` ON `recipes` (`variant_id`,`ingredient_id`);--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` text PRIMARY KEY NOT NULL,
	`sale_id` text NOT NULL,
	`variant_id` text NOT NULL,
	`product_name` text NOT NULL,
	`variant_name` text NOT NULL,
	`quantity` integer NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`recipe_snapshot` text NOT NULL,
	FOREIGN KEY (`sale_id`) REFERENCES `sales`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "item_quantity" CHECK(typeof(quantity)='integer' AND quantity BETWEEN 1 AND 100),
	CONSTRAINT "item_price" CHECK(typeof(unit_price_cents) = 'integer' AND unit_price_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "recipe_json" CHECK(json_valid(recipe_snapshot))
);
--> statement-breakpoint
CREATE INDEX `sale_items_sale` ON `sale_items` (`sale_id`);--> statement-breakpoint
CREATE TABLE `sales` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`status` text NOT NULL,
	`cart_key` text NOT NULL,
	`customer` text NOT NULL,
	`subtotal_cents` integer NOT NULL,
	`discount_cents` integer NOT NULL,
	`tax_bps` integer NOT NULL,
	`tax_cents` integer NOT NULL,
	`total_cents` integer NOT NULL,
	`created_at` text NOT NULL,
	`completed_at` text,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "sale_status" CHECK(status IN ('pending','completed','void')),
	CONSTRAINT "subtotal_money" CHECK(typeof(subtotal_cents) = 'integer' AND subtotal_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "discount_money" CHECK(typeof(discount_cents) = 'integer' AND discount_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "tax_money" CHECK(typeof(tax_cents) = 'integer' AND tax_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "total_money" CHECK(typeof(total_cents) = 'integer' AND total_cents BETWEEN 0 AND 2147483647),
	CONSTRAINT "sale_discount" CHECK(discount_cents<=subtotal_cents),
	CONSTRAINT "tax_rate" CHECK(typeof(tax_bps)='integer' AND tax_bps BETWEEN 0 AND 10000),
	CONSTRAINT "total_math" CHECK(total_cents=subtotal_cents-discount_cents+tax_cents)
);
--> statement-breakpoint
CREATE INDEX `sales_date` ON `sales` (`completed_at`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `sessions_user` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_expiry` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	CONSTRAINT "user_role" CHECK(role IN ('admin','cashier')),
	CONSTRAINT "user_active" CHECK(active IN (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);