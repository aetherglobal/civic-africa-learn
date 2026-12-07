DROP INDEX "enrollments_created_by_id_index";--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD COLUMN "question_indexes" integer[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD COLUMN "breakdown" jsonb;--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD COLUMN "submitted_date" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "quiz_attempts_created_by_id_index" ON "quiz_attempts" USING btree ("created_by_id");--> statement-breakpoint
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_created_by_id_course_id_unique" UNIQUE("created_by_id","course_id");--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_created_by_id_course_id_unique" UNIQUE("created_by_id","course_id");