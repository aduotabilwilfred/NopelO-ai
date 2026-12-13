ALTER TABLE "issue_reports" ADD COLUMN "category" text DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "issue_reports" ADD COLUMN "code" text;