-- Catch-up: these columns are in schema.prisma but were never added by a migration (they were created with db push).
-- IF NOT EXISTS keeps this safe on databases that already have them.
ALTER TABLE "Section" ADD COLUMN IF NOT EXISTS "nameAr" TEXT;
ALTER TABLE "Section" ADD COLUMN IF NOT EXISTS "descriptionAr" TEXT;
