CREATE TYPE "request_status" AS ENUM('pending', 'accepted', 'rejected');--> statement-breakpoint
CREATE TABLE "connection_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"sender_id" uuid NOT NULL,
	"receiver_id" uuid NOT NULL,
	"status" "request_status" DEFAULT 'pending'::"request_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "no_self_request" CHECK ("sender_id" <> "receiver_id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_pair" ON "connection_requests" (LEAST("sender_id", "receiver_id"),GREATEST("sender_id","receiver_id"));--> statement-breakpoint
CREATE INDEX "receiver_idx" ON "connection_requests" ("receiver_id");--> statement-breakpoint
ALTER TABLE "connection_requests" ADD CONSTRAINT "connection_requests_sender_id_users_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "connection_requests" ADD CONSTRAINT "connection_requests_receiver_id_users_id_fkey" FOREIGN KEY ("receiver_id") REFERENCES "users"("id") ON DELETE CASCADE;