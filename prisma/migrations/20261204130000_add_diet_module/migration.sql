-- D2 Coach personal layer (Phase 3): menu-style carb-cycling diet module.
-- Entirely new, additive tables - nothing existing changes, so this is safe
-- to roll back by dropping everything it creates.
-- Rollback:
--   DROP TABLE "SupplementLog";
--   DROP TABLE "CheatMealUsage";
--   DROP TABLE "DietLog";
--   DROP TABLE "MealOptionFood";
--   DROP TABLE "MealOption";
--   DROP TABLE "MealSlot";
--   DROP TABLE "DietCycleSettings";
--   DROP TYPE "SupplementType";
--   DROP TYPE "DietDayType";

-- CreateEnum
CREATE TYPE "DietDayType" AS ENUM ('LOW', 'HIGH');

-- CreateEnum
CREATE TYPE "SupplementType" AS ENUM ('WHEY', 'CREATINE', 'OMEGA3', 'MULTIVITAMIN', 'MAGNESIUM');

-- CreateTable
CREATE TABLE "DietCycleSettings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "highDayOfWeek" INTEGER NOT NULL DEFAULT 6,
    "cheatMealTargetKcal" INTEGER NOT NULL DEFAULT 875,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DietCycleSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealSlot" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "timeOfDay" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "trainingOnly" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MealSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealOption" (
    "id" TEXT NOT NULL,
    "mealSlotId" TEXT NOT NULL,
    "dayType" "DietDayType" NOT NULL,
    "label" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MealOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealOptionFood" (
    "id" TEXT NOT NULL,
    "mealOptionId" TEXT NOT NULL,
    "food" TEXT NOT NULL,
    "grams" DOUBLE PRECISION NOT NULL,
    "order" INTEGER NOT NULL,
    CONSTRAINT "MealOptionFood_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DietLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "mealSlotId" TEXT NOT NULL,
    "dayType" "DietDayType" NOT NULL,
    "mealOptionId" TEXT,
    "isOther" BOOLEAN NOT NULL DEFAULT false,
    "otherNote" TEXT,
    "otherPhotoPath" TEXT,
    "isCheatMeal" BOOLEAN NOT NULL DEFAULT false,
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DietLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CheatMealUsage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weekStart" TIMESTAMP(3) NOT NULL,
    "mealSlotId" TEXT NOT NULL,
    "usedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CheatMealUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplementLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "supplement" "SupplementType" NOT NULL,
    "taken" BOOLEAN NOT NULL DEFAULT true,
    "loggedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupplementLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DietCycleSettings_userId_key" ON "DietCycleSettings"("userId");

-- CreateIndex
CREATE INDEX "MealSlot_userId_order_idx" ON "MealSlot"("userId", "order");

-- CreateIndex
CREATE INDEX "MealOption_mealSlotId_dayType_idx" ON "MealOption"("mealSlotId", "dayType");

-- CreateIndex
CREATE UNIQUE INDEX "DietLog_userId_date_mealSlotId_key" ON "DietLog"("userId", "date", "mealSlotId");

-- CreateIndex
CREATE INDEX "DietLog_userId_date_idx" ON "DietLog"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "CheatMealUsage_userId_weekStart_key" ON "CheatMealUsage"("userId", "weekStart");

-- CreateIndex
CREATE UNIQUE INDEX "SupplementLog_userId_date_supplement_key" ON "SupplementLog"("userId", "date", "supplement");

-- AddForeignKey
ALTER TABLE "DietCycleSettings" ADD CONSTRAINT "DietCycleSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealSlot" ADD CONSTRAINT "MealSlot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealOption" ADD CONSTRAINT "MealOption_mealSlotId_fkey" FOREIGN KEY ("mealSlotId") REFERENCES "MealSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealOptionFood" ADD CONSTRAINT "MealOptionFood_mealOptionId_fkey" FOREIGN KEY ("mealOptionId") REFERENCES "MealOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DietLog" ADD CONSTRAINT "DietLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DietLog" ADD CONSTRAINT "DietLog_mealSlotId_fkey" FOREIGN KEY ("mealSlotId") REFERENCES "MealSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DietLog" ADD CONSTRAINT "DietLog_mealOptionId_fkey" FOREIGN KEY ("mealOptionId") REFERENCES "MealOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheatMealUsage" ADD CONSTRAINT "CheatMealUsage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplementLog" ADD CONSTRAINT "SupplementLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
