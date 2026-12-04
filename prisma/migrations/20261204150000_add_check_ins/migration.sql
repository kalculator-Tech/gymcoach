-- D2 Coach personal layer (Phase 4): weekly / week-6 check-ins. Weight,
-- waist and photos reuse the existing BodyweightEntry, BodyMeasurement and
-- ProgressPhoto tables; this is only the check-in event itself.
--
-- Rollback:
--   DROP TABLE "CheckIn";

CREATE TABLE "CheckIn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isSixWeek" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,

    CONSTRAINT "CheckIn_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CheckIn_userId_date_idx" ON "CheckIn"("userId", "date");

ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
