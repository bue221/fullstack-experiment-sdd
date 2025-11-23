/*
  Warnings:

  - Added the required column `ownerId` to the `programs` table without a default value. This is not possible if the table is not empty.

*/
-- Step 1: Add column as nullable first
ALTER TABLE "programs" ADD COLUMN "ownerId" INTEGER;

-- Step 2: Assign default owner (first ADMIN user, or first user if no ADMIN exists)
UPDATE "programs" 
SET "ownerId" = (
  SELECT id FROM "users" 
  WHERE role = 'ADMIN' 
  ORDER BY id ASC 
  LIMIT 1
);

-- If no ADMIN exists, use first user
UPDATE "programs" 
SET "ownerId" = (SELECT id FROM "users" ORDER BY id ASC LIMIT 1)
WHERE "ownerId" IS NULL;

-- Step 3: Make column NOT NULL
ALTER TABLE "programs" ALTER COLUMN "ownerId" SET NOT NULL;

-- Step 4: Add foreign key constraint
ALTER TABLE "programs" ADD CONSTRAINT "programs_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
