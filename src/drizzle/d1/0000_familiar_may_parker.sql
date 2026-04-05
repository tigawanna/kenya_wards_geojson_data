CREATE TABLE `kenya_constituencies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`code` integer NOT NULL,
	`county_id` integer NOT NULL,
	`geometry` text NOT NULL,
	FOREIGN KEY (`county_id`) REFERENCES `kenya_counties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kenya_constituencies_code_unique` ON `kenya_constituencies` (`code`);--> statement-breakpoint
CREATE TABLE `kenya_counties` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`code` integer NOT NULL,
	`geometry` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kenya_counties_code_unique` ON `kenya_counties` (`code`);--> statement-breakpoint
CREATE TABLE `kenya_governors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`county_id` integer NOT NULL,
	`party_id` integer NOT NULL,
	`from_date` text,
	`to_date` text,
	FOREIGN KEY (`county_id`) REFERENCES `kenya_counties`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `kenya_parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `kenya_mcas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`ward_id` integer NOT NULL,
	`party_id` integer NOT NULL,
	`from_date` text,
	`to_date` text,
	FOREIGN KEY (`ward_id`) REFERENCES `kenya_wards`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `kenya_parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `kenya_mps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`constituency_id` integer NOT NULL,
	`party_id` integer NOT NULL,
	`from_date` text,
	`to_date` text,
	FOREIGN KEY (`constituency_id`) REFERENCES `kenya_constituencies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`party_id`) REFERENCES `kenya_parties`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `kenya_parties` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`code` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kenya_parties_code_unique` ON `kenya_parties` (`code`);--> statement-breakpoint
CREATE TABLE `kenya_wards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ward_code` text NOT NULL,
	`name` text NOT NULL,
	`constituency_id` integer NOT NULL,
	`sub_county` text,
	`geometry` text NOT NULL,
	FOREIGN KEY (`constituency_id`) REFERENCES `kenya_constituencies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kenya_wards_ward_code_unique` ON `kenya_wards` (`ward_code`);