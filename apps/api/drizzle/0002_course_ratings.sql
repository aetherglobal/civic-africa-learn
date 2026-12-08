CREATE TABLE "course_ratings" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"rating" integer NOT NULL,
	"review" text,
	"learner_name" text,
	CONSTRAINT "course_ratings_created_by_id_course_id_unique" UNIQUE("created_by_id","course_id")
);
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "rating_total" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "rating_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "course_ratings_course_id_index" ON "course_ratings" USING btree ("course_id");--> statement-breakpoint
-- Old AI covers were replaced by the Unsplash set in apps/web/public/media/courses.
UPDATE "courses" SET "cover_image" = NULL WHERE "cover_image" LIKE '/media/%' AND "cover_image" NOT LIKE '/media/courses/%';
