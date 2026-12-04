ALTER TABLE "bookings" ADD COLUMN "cancelledAt" TIMESTAMP(3), ADD COLUMN "seatSnapshot" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "bookings" b SET "seatSnapshot" = ARRAY(SELECT s.seat FROM "booked_seats" s WHERE s."bookingId" = b.id ORDER BY s.seat);
CREATE TABLE "watchlist" (
 "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
 "movieId" TEXT NOT NULL REFERENCES "movies"("id") ON DELETE CASCADE,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY ("userId", "movieId")
);
CREATE TABLE "seat_holds" (
 "id" TEXT PRIMARY KEY, "showtimeId" TEXT NOT NULL REFERENCES "showtimes"("id") ON DELETE CASCADE,
 "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
 "seat" TEXT NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX "seat_holds_showtimeId_seat_key" ON "seat_holds"("showtimeId", "seat");
CREATE INDEX "seat_holds_userId_showtimeId_idx" ON "seat_holds"("userId", "showtimeId");
CREATE INDEX "seat_holds_expiresAt_idx" ON "seat_holds"("expiresAt");
