ALTER TABLE "users" ADD COLUMN "country" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "goal" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "start_track" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "placement_score" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "onboarding_done_at" timestamp with time zone;