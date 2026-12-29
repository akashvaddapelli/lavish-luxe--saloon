CREATE TABLE `accounts` (
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`provider` text NOT NULL,
	`providerAccountId` text NOT NULL,
	`refresh_token` text,
	`access_token` text,
	`expires_at` integer,
	`token_type` text,
	`scope` text,
	`id_token` text,
	`session_state` text,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `blog_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`content` text,
	`excerpt` text,
	`author_name` text,
	`category` text,
	`tags` text,
	`cover_image_url` text,
	`read_time_mins` integer DEFAULT 5,
	`is_published` integer DEFAULT false,
	`published_at` text,
	`created_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `blog_posts_slug_unique` ON `blog_posts` (`slug`);--> statement-breakpoint
CREATE TABLE `booking_services` (
	`id` text PRIMARY KEY NOT NULL,
	`booking_id` text NOT NULL,
	`service_id` text NOT NULL,
	`price` real,
	`duration_minutes` integer,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`booking_ref` text,
	`user_id` text,
	`service_id` text,
	`stylist_id` text,
	`booking_date` text NOT NULL,
	`booking_time` text NOT NULL,
	`duration_minutes` integer DEFAULT 60,
	`amount` real DEFAULT 0,
	`discount_amount` real,
	`coupon_code` text,
	`customer_name` text,
	`customer_phone` text,
	`customer_email` text,
	`special_requests` text,
	`reference_image_url` text,
	`status` text DEFAULT 'confirmed',
	`payment_status` text DEFAULT 'pay_at_salon',
	`payment_method` text,
	`razorpay_order_id` text,
	`razorpay_payment_id` text,
	`loyalty_points_earned` integer,
	`loyalty_points_used` integer,
	`reminder_sent` integer DEFAULT false,
	`rescheduled_from` text,
	`created_at` text DEFAULT (datetime('now')),
	`updated_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_stylist_slot_unique` ON `bookings` (`stylist_id`,`booking_date`,`booking_time`) WHERE "bookings"."status" != 'cancelled';--> statement-breakpoint
CREATE TABLE `contact_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text,
	`phone` text,
	`subject` text,
	`message` text,
	`attachment_url` text,
	`is_read` integer DEFAULT false,
	`created_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`discount_type` text NOT NULL,
	`discount_value` real NOT NULL,
	`min_order_value` real,
	`max_discount` real,
	`max_uses` integer,
	`used_count` integer DEFAULT 0,
	`is_active` integer DEFAULT true,
	`valid_from` text,
	`valid_until` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `coupons_code_unique` ON `coupons` (`code`);--> statement-breakpoint
CREATE TABLE `gallery` (
	`id` text PRIMARY KEY NOT NULL,
	`image_url` text NOT NULL,
	`before_image_url` text,
	`title` text,
	`category` text,
	`service_id` text,
	`stylist_id` text,
	`is_featured` integer DEFAULT false,
	`sort_order` integer DEFAULT 0,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `gift_vouchers` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`purchaser_id` text,
	`recipient_name` text,
	`recipient_email` text,
	`personal_message` text,
	`amount` real NOT NULL,
	`balance` real NOT NULL,
	`razorpay_payment_id` text,
	`is_delivered` integer DEFAULT false,
	`expires_at` text,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`purchaser_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gift_vouchers_code_unique` ON `gift_vouchers` (`code`);--> statement-breakpoint
CREATE TABLE `loyalty_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`booking_id` text,
	`type` text NOT NULL,
	`points` integer NOT NULL,
	`description` text,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `membership_plans` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`tier` text,
	`price_monthly` real NOT NULL,
	`price_annual` real,
	`discount_pct` real DEFAULT 0,
	`welcome_points` integer DEFAULT 0,
	`benefits` text,
	`free_services` text,
	`is_active` integer DEFAULT true,
	`is_popular` integer DEFAULT false
);
--> statement-breakpoint
CREATE UNIQUE INDEX `membership_plans_slug_unique` ON `membership_plans` (`slug`);--> statement-breakpoint
CREATE TABLE `newsletter_subscribers` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`first_name` text,
	`is_active` integer DEFAULT true,
	`discount_sent` integer DEFAULT false,
	`subscribed_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `newsletter_subscribers_email_unique` ON `newsletter_subscribers` (`email`);--> statement-breakpoint
CREATE TABLE `notification_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`target_email` text NOT NULL,
	`title` text NOT NULL,
	`message` text NOT NULL,
	`provider` text NOT NULL,
	`status` text NOT NULL,
	`channel` text DEFAULT 'email' NOT NULL,
	`error_message` text,
	`created_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`service_id` text,
	`stylist_id` text,
	`booking_id` text,
	`rating` integer NOT NULL,
	`review_text` text,
	`review_images` text,
	`is_approved` integer DEFAULT false,
	`is_verified` integer DEFAULT false,
	`helpful_count` integer DEFAULT 0,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `saved_looks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`gallery_id` text,
	`mood_board` text,
	`saved_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gallery_id`) REFERENCES `gallery`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `service_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`icon` text,
	`description` text,
	`image_url` text,
	`color_hex` text,
	`is_active` integer DEFAULT true,
	`sort_order` integer DEFAULT 0
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_categories_slug_unique` ON `service_categories` (`slug`);--> statement-breakpoint
CREATE TABLE `service_packages` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`service_ids` text,
	`total_price` real DEFAULT 0,
	`discount_pct` real DEFAULT 0,
	`is_saved` integer DEFAULT false,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`price` real DEFAULT 0 NOT NULL,
	`duration_minutes` integer DEFAULT 60,
	`image_url` text,
	`is_active` integer DEFAULT true,
	`is_popular` integer DEFAULT false,
	`tags` text,
	`sort_order` integer DEFAULT 0,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`category_id`) REFERENCES `service_categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`sessionToken` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`expires` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stylist_availability` (
	`id` text PRIMARY KEY NOT NULL,
	`stylist_id` text NOT NULL,
	`day_of_week` integer NOT NULL,
	`start_time` text DEFAULT '09:00',
	`end_time` text DEFAULT '20:00',
	`slot_duration_mins` integer DEFAULT 30,
	`is_active` integer DEFAULT true,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stylist_service_map` (
	`stylist_id` text NOT NULL,
	`service_id` text NOT NULL,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stylists` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`role` text,
	`bio` text,
	`avatar_url` text,
	`specialities` text,
	`certifications` text,
	`experience_years` integer DEFAULT 0,
	`rating` real DEFAULT 5,
	`total_reviews` integer DEFAULT 0,
	`is_available` integer DEFAULT true,
	`is_stylist_of_month` integer DEFAULT false,
	`instagram_url` text,
	`portfolio_images` text,
	`languages_spoken` text,
	`sort_order` integer DEFAULT 0,
	`created_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE TABLE `user_memberships` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`plan_id` text NOT NULL,
	`status` text DEFAULT 'active',
	`billing_cycle` text DEFAULT 'monthly',
	`started_at` text DEFAULT (datetime('now')),
	`expires_at` text,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`plan_id`) REFERENCES `membership_plans`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`emailVerified` integer,
	`image` text,
	`password` text,
	`role` text DEFAULT 'user',
	`phone` text,
	`birthday` text,
	`default_location` text,
	`loyalty_points` integer DEFAULT 0,
	`membership_tier` text DEFAULT 'none',
	`membership_expiry` text,
	`total_spent` real DEFAULT 0,
	`notification_email` integer DEFAULT true,
	`notification_sms` integer DEFAULT false,
	`notification_push` integer DEFAULT false,
	`push_subscription` text,
	`referral_code` text,
	`referred_by` text,
	`created_at` text DEFAULT (datetime('now')),
	`updated_at` text DEFAULT (datetime('now'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `verificationTokens` (
	`identifier` text NOT NULL,
	`token` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `waitlist` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`service_id` text NOT NULL,
	`stylist_id` text,
	`desired_date` text NOT NULL,
	`desired_time` text,
	`position` integer DEFAULT 0,
	`is_notified` integer DEFAULT false,
	`created_at` text DEFAULT (datetime('now')),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`stylist_id`) REFERENCES `stylists`(`id`) ON UPDATE no action ON DELETE no action
);
