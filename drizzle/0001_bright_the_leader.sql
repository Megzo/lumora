CREATE TABLE `session_recordings` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`livekit_egress_id` text NOT NULL,
	`idx` integer NOT NULL,
	`status` text DEFAULT 'recording' NOT NULL,
	`filepath` text NOT NULL,
	`file_url` text,
	`error_message` text,
	`started_at` integer NOT NULL,
	`ended_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recordings_session_idx_unique` ON `session_recordings` (`session_id`,`idx`);--> statement-breakpoint
CREATE UNIQUE INDEX `recordings_egress_unique` ON `session_recordings` (`livekit_egress_id`);--> statement-breakpoint
ALTER TABLE `sessions` DROP COLUMN `livekit_egress_id`;--> statement-breakpoint
ALTER TABLE `sessions` DROP COLUMN `recording_url`;