CREATE TABLE `constituencies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`constituency_code` integer NOT NULL,
	`constituency_name` text NOT NULL,
	`county_code` integer NOT NULL,
	`geometry` text NOT NULL,
	FOREIGN KEY (`county_code`) REFERENCES `counties`(`county_code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `constituencies_constituency_code_unique` ON `constituencies` (`constituency_code`);--> statement-breakpoint
CREATE TABLE `counties` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`county_code` integer NOT NULL,
	`county_name` text NOT NULL,
	`geometry` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `counties_county_code_unique` ON `counties` (`county_code`);--> statement-breakpoint
CREATE TABLE `governors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`county_code` integer NOT NULL,
	`party_id` integer,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`county_code`) REFERENCES `counties`(`county_code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `mcas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`ward_code` text NOT NULL,
	`party_id` integer,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`ward_code`) REFERENCES `wards`(`ward_code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `mps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`constituency_code` integer NOT NULL,
	`party_id` integer,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`constituency_code`) REFERENCES `constituencies`(`constituency_code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `parties` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`abbreviation` text,
	`active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `parties_name_unique` ON `parties` (`name`);--> statement-breakpoint
CREATE TABLE `wards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ward_code` text NOT NULL,
	`ward_name` text NOT NULL,
	`constituency_code` integer NOT NULL,
	`county_code` integer NOT NULL,
	`geometry` text NOT NULL,
	FOREIGN KEY (`constituency_code`) REFERENCES `constituencies`(`constituency_code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`county_code`) REFERENCES `counties`(`county_code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wards_ward_code_unique` ON `wards` (`ward_code`);