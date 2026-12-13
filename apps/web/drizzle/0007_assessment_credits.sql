CREATE TABLE "assessment_credits" (
	"user_id" uuid NOT NULL,
	"assessment_id" text NOT NULL,
	"track" text NOT NULL,
	"concept" text NOT NULL,
	"correct" integer NOT NULL,
	"asked" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_credits_user_id_assessment_id_track_concept_pk" PRIMARY KEY("user_id","assessment_id","track","concept")
);
--> statement-breakpoint
ALTER TABLE "assessment_credits" ADD CONSTRAINT "assessment_credits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;