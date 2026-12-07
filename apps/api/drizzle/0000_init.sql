CREATE TABLE "certificates" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"course_title" text,
	"learner_name" text,
	"issued_on" text,
	"verification_code" text NOT NULL,
	"score" integer,
	CONSTRAINT "certificates_verification_code_unique" UNIQUE("verification_code")
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"created_by" text,
	"title" text NOT NULL,
	"code" text,
	"pillar" text NOT NULL,
	"summary" text,
	"objective" text,
	"cover_image" text,
	"language" text DEFAULT 'English' NOT NULL,
	"duration_minutes" integer,
	"status" text DEFAULT 'draft' NOT NULL,
	"review_feedback" text,
	"is_starter" boolean DEFAULT false NOT NULL,
	"pass_mark" integer DEFAULT 70 NOT NULL,
	"scope" text DEFAULT 'general' NOT NULL,
	"country" text
);
--> statement-breakpoint
CREATE TABLE "enrollments" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"completed_lesson_ids" text[] DEFAULT '{}' NOT NULL,
	"last_lesson_id" text
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"module_id" text NOT NULL,
	"title" text NOT NULL,
	"order" integer,
	"video_url" text,
	"content" text,
	"duration_minutes" integer DEFAULT 8 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "modules" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"order" integer
);
--> statement-breakpoint
CREATE TABLE "quiz_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"quiz_id" text,
	"score" integer,
	"correct" integer,
	"total" integer,
	"passed" boolean
);
--> statement-breakpoint
CREATE TABLE "quizzes" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_id" text,
	"course_id" text NOT NULL,
	"title" text,
	"questions" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"created_date" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_date" timestamp with time zone DEFAULT now() NOT NULL,
	"clerk_id" text NOT NULL,
	"email" text NOT NULL,
	"full_name" text,
	"role" text DEFAULT 'user' NOT NULL,
	"access_level" text DEFAULT 'basic' NOT NULL,
	"country" text,
	"preferred_language" text,
	"onboarded" boolean DEFAULT false NOT NULL,
	CONSTRAINT "users_clerk_id_unique" UNIQUE("clerk_id")
);
--> statement-breakpoint
CREATE INDEX "enrollments_created_by_id_index" ON "enrollments" USING btree ("created_by_id");--> statement-breakpoint
CREATE INDEX "lessons_course_id_index" ON "lessons" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "modules_course_id_index" ON "modules" USING btree ("course_id");--> statement-breakpoint
CREATE INDEX "quizzes_course_id_index" ON "quizzes" USING btree ("course_id");