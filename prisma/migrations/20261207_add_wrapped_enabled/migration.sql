-- AlterTable: Add manual launch flag for Lauryn Beauty Studio Wrapped (FR-35)
ALTER TABLE "SiteSettings" ADD COLUMN IF NOT EXISTS "wrappedEnabled" BOOLEAN NOT NULL DEFAULT false;
