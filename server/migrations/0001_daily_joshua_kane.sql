CREATE TABLE "batch_ocr_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer NOT NULL,
	"file_name" text NOT NULL,
	"status" text DEFAULT 'processing' NOT NULL,
	"extracted_text" text,
	"paper_id" integer,
	"error" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "batch_ocr_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"status" text DEFAULT 'processing' NOT NULL,
	"total_files" integer NOT NULL,
	"processed_files" integer DEFAULT 0 NOT NULL,
	"failed_files" integer DEFAULT 0 NOT NULL,
	"structured_data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "folders" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" text NOT NULL,
	"subject" text,
	"class" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paper_analytics" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"paper_id" integer NOT NULL,
	"subject" text NOT NULL,
	"class" text NOT NULL,
	"view_count" integer DEFAULT 0,
	"download_count" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"order_id" text,
	"payment_id" text,
	"amount" numeric(10, 2) NOT NULL,
	"currency" text DEFAULT 'INR',
	"credits_added" integer NOT NULL,
	"status" text DEFAULT 'pending',
	"plan_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payments_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "payments_payment_id_unique" UNIQUE("payment_id")
);
--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "exam_name" text;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "total_questions" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "total_marks" integer;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "duration" text;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "tags" text;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "folder_id" integer;--> statement-breakpoint
ALTER TABLE "papers" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;