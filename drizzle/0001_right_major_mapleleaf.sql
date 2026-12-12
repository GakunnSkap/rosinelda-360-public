CREATE TABLE `checkout_requests` (
	`key` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`request_hash` text NOT NULL,
	`result` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "checkout_result_json" CHECK(json_valid(result))
);
--> statement-breakpoint
CREATE TABLE `sale_quotes` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`cart_key` text NOT NULL,
	`snapshot` text NOT NULL,
	`fingerprint` text NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "quote_json" CHECK(json_valid(snapshot))
);
--> statement-breakpoint
CREATE INDEX `quotes_user_expiry` ON `sale_quotes` (`user_id`,`expires_at`);