CREATE TABLE "review_state" (
	"user_id" uuid NOT NULL,
	"track" text NOT NULL,
	"concept" text NOT NULL,
	"step" integer DEFAULT 0 NOT NULL,
	"next_due" timestamp with time zone NOT NULL,
	"reviews" integer DEFAULT 0 NOT NULL,
	"correct" integer DEFAULT 0 NOT NULL,
	"last_reviewed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "review_state" ADD CONSTRAINT "review_state_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "review_state_one_idx" ON "review_state" USING btree ("user_id","track","concept");