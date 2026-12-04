ALTER TABLE "movies"
  ADD COLUMN "tmdbId" INTEGER,
  ADD COLUMN "backdropUrl" TEXT,
  ADD COLUMN "images" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "cast" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "trailerUrl" TEXT,
  ADD COLUMN "releaseDate" TEXT,
  ADD COLUMN "originalLanguage" TEXT,
  ADD COLUMN "tmdbSyncedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "movies_tmdbId_key" ON "movies"("tmdbId");
