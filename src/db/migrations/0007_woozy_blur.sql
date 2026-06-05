ALTER TABLE "ai_usage" ADD COLUMN "generation_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "ai_usage_user_generation_idx" ON "ai_usage" USING btree ("user_id","type","generation_id");