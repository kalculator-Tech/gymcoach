-- D2 training-method exercise tag (personal "D2 Coach" layer on top of
-- upstream GymCoach): additive, nullable, no default. Existing rows read
-- NULL (not tagged), so nothing about the current progression, session, or
-- catalog logic changes until an exercise is explicitly tagged.
-- Rollback: ALTER TABLE "Exercise" DROP COLUMN "d2Tag"; DROP TYPE "D2Tag";

-- CreateEnum
CREATE TYPE "D2Tag" AS ENUM ('D2', 'SAFE');

-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN "d2Tag" "D2Tag";
