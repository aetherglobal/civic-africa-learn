-- Remove rows orphaned by earlier course deletes so the foreign keys below can be added.
DELETE FROM "lessons" WHERE "module_id" NOT IN (SELECT "id" FROM "modules") OR "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
DELETE FROM "modules" WHERE "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
DELETE FROM "quizzes" WHERE "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
DELETE FROM "quiz_attempts" WHERE "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
DELETE FROM "enrollments" WHERE "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
DELETE FROM "course_ratings" WHERE "course_id" NOT IN (SELECT "id" FROM "courses");--> statement-breakpoint
ALTER TABLE "certificates" ALTER COLUMN "issued_on" SET DATA TYPE date USING NULLIF("issued_on", '')::date;--> statement-breakpoint
ALTER TABLE "course_ratings" ADD CONSTRAINT "course_ratings_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_module_id_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "modules" ADD CONSTRAINT "modules_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;