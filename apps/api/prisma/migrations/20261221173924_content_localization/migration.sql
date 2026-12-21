-- AlterEnum
ALTER TYPE "TourCategory" ADD VALUE 'FOOD_COFFEE';

-- AlterTable
ALTER TABLE "tours" ADD COLUMN     "route" TEXT[] DEFAULT ARRAY[]::TEXT[];
