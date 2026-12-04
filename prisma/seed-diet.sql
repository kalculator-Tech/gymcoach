-- D2 Coach personal layer (Phase 3): a first-pass carb-cycling menu.
--
-- Not a migration - this is DATA, meant to be reviewed and adjusted, not
-- applied automatically on every deploy. Portions are Claude's proposal per
-- spec 3.4 (current weight 67kg, height 169.5cm, goal: lean bulk), rounded to
-- clean numbers, not lab-measured - a starting point to tune after a week or
-- two, not a final answer. Re-running this for the same email replaces that
-- user's menu (DietCycleSettings, meal slots/options/foods) but leaves their
-- logged history (DietLog, CheatMealUsage, SupplementLog) untouched.
--
-- Approximate daily totals this seeds (kcal / protein / fat / carbs):
--   Low day, rest:     ~2270 kcal | P170g F77g  C220g
--   Low day, training: ~2615 kcal | P203g F82g  C265g (adds the shake)
--   High day (training, carb-up): ~2960 kcal | P209g F62g C392g
--
-- Run against the target deployment's database (the db container has no
-- host-exposed port in production, so pipe the script in over stdin):
--   docker exec -i gymcoach-db psql -U gymcoach -d gymcoach \
--     -v target_email=you@example.com -f - < prisma/seed-diet.sql
-- (the email must already have an account - sign up first.)
--
-- Written as plain SQL plus psql's \gset (not a PL/pgSQL DO block): psql does
-- its :'var' substitution only outside dollar-quoted ($$...$$) text, so a
-- DO $$ ... $$ body can never see -v values or other client-side variables.

\set ON_ERROR_STOP on

SELECT id AS uid FROM "User" WHERE email = :'target_email' \gset
\if :{?uid}
\else
  \echo 'No user with that email - sign up first, then re-run this.'
  \quit
\endif

-- Replaces any previously-seeded menu for this user. Cascades to
-- MealOption/MealOptionFood for those slots only; logged history is untouched.
DELETE FROM "MealSlot" WHERE "userId" = :'uid';

INSERT INTO "DietCycleSettings" (id, "userId", "highDayOfWeek", "cheatMealTargetKcal", "createdAt", "updatedAt")
VALUES (gen_random_uuid()::text, :'uid', 6, 875, now(), now())
ON CONFLICT ("userId") DO UPDATE SET
  "highDayOfWeek" = 6, "cheatMealTargetKcal" = 875, "updatedAt" = now();

-- ---------------- Breakfast ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Breakfast', '07:00', 1, false, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Oats and whey', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Oats (dry)', 90, 1),
  (gen_random_uuid()::text, :'opt_id', 'Whey protein', 30, 2),
  (gen_random_uuid()::text, :'opt_id', 'Peanut butter', 15, 3),
  (gen_random_uuid()::text, :'opt_id', 'Banana', 120, 4);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Eggs and toast', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Eggs (whole)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Wholegrain bread', 70, 2),
  (gen_random_uuid()::text, :'opt_id', 'Avocado', 40, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Oats and whey', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Oats (dry)', 100, 1),
  (gen_random_uuid()::text, :'opt_id', 'Whey protein', 30, 2),
  (gen_random_uuid()::text, :'opt_id', 'Honey', 20, 3),
  (gen_random_uuid()::text, :'opt_id', 'Banana', 120, 4);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Eggs and toast', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Eggs (whole)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Wholegrain bread', 120, 2),
  (gen_random_uuid()::text, :'opt_id', 'Honey', 15, 3);

-- ---------------- Snack ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Snack', '10:30', 2, false, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Yogurt and almonds', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Greek yogurt', 200, 1),
  (gen_random_uuid()::text, :'opt_id', 'Almonds', 15, 2);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Yogurt and oats', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Greek yogurt', 200, 1),
  (gen_random_uuid()::text, :'opt_id', 'Honey', 20, 2),
  (gen_random_uuid()::text, :'opt_id', 'Oats (dry)', 30, 3);

-- ---------------- Lunch ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Lunch', '13:30', 3, false, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Chicken and rice', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Chicken breast', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'White rice (cooked)', 180, 2),
  (gen_random_uuid()::text, :'opt_id', 'Mixed vegetables', 150, 3),
  (gen_random_uuid()::text, :'opt_id', 'Olive oil', 5, 4);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Beef and rice', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Lean ground beef (95/5, cooked)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Basmati rice (cooked)', 100, 2),
  (gen_random_uuid()::text, :'opt_id', 'Broccoli', 150, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Chicken and rice', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Chicken breast', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'White rice (cooked)', 250, 2),
  (gen_random_uuid()::text, :'opt_id', 'Mixed vegetables', 150, 3),
  (gen_random_uuid()::text, :'opt_id', 'Olive oil', 5, 4);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Beef and rice', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Lean ground beef (95/5, cooked)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Basmati rice (cooked)', 220, 2),
  (gen_random_uuid()::text, :'opt_id', 'Broccoli', 150, 3);

-- ---------------- Post-workout shake (training days only) ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Post-workout shake', '16:30', 4, true, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Whey, banana and oats', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Whey protein', 35, 1),
  (gen_random_uuid()::text, :'opt_id', 'Banana', 100, 2),
  (gen_random_uuid()::text, :'opt_id', 'Oats (dry)', 30, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Whey, banana and oats', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Whey protein', 35, 1),
  (gen_random_uuid()::text, :'opt_id', 'Banana', 100, 2),
  (gen_random_uuid()::text, :'opt_id', 'Oats (dry)', 30, 3);

-- ---------------- Dinner ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Dinner', '19:30', 5, false, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Salmon and sweet potato', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Salmon (cooked)', 130, 1),
  (gen_random_uuid()::text, :'opt_id', 'Sweet potato (cooked)', 220, 2),
  (gen_random_uuid()::text, :'opt_id', 'Green salad', 100, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Turkey and quinoa', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Turkey breast (cooked)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Quinoa (cooked)', 100, 2),
  (gen_random_uuid()::text, :'opt_id', 'Asparagus', 150, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Beef and rice', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Lean ground beef (95/5, cooked)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Basmati rice (cooked)', 200, 2),
  (gen_random_uuid()::text, :'opt_id', 'Broccoli', 150, 3);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Salmon and sweet potato', 2, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Salmon (cooked)', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Sweet potato (cooked)', 300, 2),
  (gen_random_uuid()::text, :'opt_id', 'Green salad', 100, 3);

-- ---------------- Late meal ----------------
SELECT gen_random_uuid()::text AS slot_id \gset
INSERT INTO "MealSlot" (id, "userId", name, "timeOfDay", "order", "trainingOnly", "createdAt")
VALUES (:'slot_id', :'uid', 'Late meal', '21:30', 6, false, now());

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'LOW', 'Cottage cheese and walnuts', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Cottage cheese', 200, 1),
  (gen_random_uuid()::text, :'opt_id', 'Walnuts', 10, 2);

SELECT gen_random_uuid()::text AS opt_id \gset
INSERT INTO "MealOption" (id, "mealSlotId", "dayType", label, "order", "createdAt")
VALUES (:'opt_id', :'slot_id', 'HIGH', 'Cottage cheese and dates', 1, now());
INSERT INTO "MealOptionFood" (id, "mealOptionId", food, grams, "order") VALUES
  (gen_random_uuid()::text, :'opt_id', 'Cottage cheese', 150, 1),
  (gen_random_uuid()::text, :'opt_id', 'Dates', 30, 2);

\echo 'Diet menu seeded.'
