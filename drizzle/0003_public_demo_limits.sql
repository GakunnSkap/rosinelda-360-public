CREATE TABLE `request_limits` (`id` text PRIMARY KEY NOT NULL, `window_start` integer NOT NULL, `hits` integer NOT NULL, `expires_at` integer NOT NULL);
--> statement-breakpoint
CREATE INDEX `request_limits_expiry` ON `request_limits` (`expires_at`);
