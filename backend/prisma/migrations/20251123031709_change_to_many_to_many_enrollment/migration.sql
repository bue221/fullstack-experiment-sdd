-- CreateTable
CREATE TABLE "user_programs" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "programId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_programs_pkey" PRIMARY KEY ("id")
);

-- Migrate existing data from users.programId to user_programs
-- Only migrate if the column exists and has data
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'programId'
    ) THEN
        INSERT INTO "user_programs" ("userId", "programId", "createdAt", "updatedAt")
        SELECT id, "programId", "createdAt", "updatedAt"
        FROM "users"
        WHERE "programId" IS NOT NULL;
    END IF;
END $$;

-- CreateIndex
CREATE UNIQUE INDEX "user_programs_userId_programId_key" ON "user_programs"("userId", "programId");

-- AddForeignKey
ALTER TABLE "user_programs" ADD CONSTRAINT "user_programs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_programs" ADD CONSTRAINT "user_programs_programId_fkey" FOREIGN KEY ("programId") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- DropForeignKey (only if it exists)
ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_programId_fkey";

-- AlterTable (only if column exists)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'programId'
    ) THEN
        ALTER TABLE "users" DROP COLUMN "programId";
    END IF;
END $$;

