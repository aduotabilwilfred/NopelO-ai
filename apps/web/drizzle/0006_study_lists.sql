CREATE TABLE "study_list_items" (
	"list_id" uuid NOT NULL,
	"track" text NOT NULL,
	"concept" text NOT NULL,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "study_list_items_list_id_track_concept_pk" PRIMARY KEY("list_id","track","concept")
);
--> statement-breakpoint
CREATE TABLE "study_lists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "study_list_items" ADD CONSTRAINT "study_list_items_list_id_study_lists_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."study_lists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_lists" ADD CONSTRAINT "study_lists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "study_lists_user_idx" ON "study_lists" USING btree ("user_id");