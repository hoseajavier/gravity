ALTER TABLE "movies" ADD COLUMN "catalogActive" BOOLEAN NOT NULL DEFAULT false;
UPDATE "movies" SET "catalogActive" = true WHERE "tmdbId" IS NOT NULL;
CREATE TABLE "catalog_sync" ("id" TEXT NOT NULL PRIMARY KEY, "syncedAt" TIMESTAMP(3), "leaseUntil" TIMESTAMP(3));
