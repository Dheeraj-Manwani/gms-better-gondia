-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."Department" ADD VALUE 'MSEDCL_DEORI';
ALTER TYPE "public"."Department" ADD VALUE 'CIVIL_SURGEON_GONDIA';
ALTER TYPE "public"."Department" ADD VALUE 'FDA_GONDIA';
ALTER TYPE "public"."Department" ADD VALUE 'RURAL_WATER_SUPPLY_DEPARTMENT_ZP';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."Role" ADD VALUE 'MSEDCL_DEORI';
ALTER TYPE "public"."Role" ADD VALUE 'CIVIL_SURGEON_GONDIA';
ALTER TYPE "public"."Role" ADD VALUE 'FDA_GONDIA';
ALTER TYPE "public"."Role" ADD VALUE 'RURAL_WATER_SUPPLY_DEPARTMENT_ZP';

-- AlterTable
ALTER TABLE "public"."Remark" ADD COLUMN     "mediaType" TEXT,
ADD COLUMN     "mediaUrl" TEXT;
