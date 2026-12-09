ALTER TABLE "discussion_posts" ADD COLUMN "edited_date" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "fellowship_applications" ADD COLUMN "status" text DEFAULT 'new' NOT NULL;