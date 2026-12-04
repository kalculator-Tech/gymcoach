-- D2 Coach personal layer (Phase 2): standing week-structure reminders
-- (cardio rule text, abs frequency target) that accompany whichever split
-- template is active. Additive, nullable/defaulted columns on User.
--
-- Rollback:
--   ALTER TABLE "User" DROP COLUMN "cardioRule";
--   ALTER TABLE "User" DROP COLUMN "absTargetPerWeek";

ALTER TABLE "User" ADD COLUMN "cardioRule" TEXT;
ALTER TABLE "User" ADD COLUMN "absTargetPerWeek" INTEGER DEFAULT 4;
