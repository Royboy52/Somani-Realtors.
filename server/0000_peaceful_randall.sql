CREATE TABLE `viewing_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor` text NOT NULL,
	`property` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`date` text NOT NULL,
	`time_window` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'Requested' NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `requests_by_visitor` ON `viewing_requests` (`visitor`);