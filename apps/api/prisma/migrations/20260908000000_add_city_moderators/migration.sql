-- AlterEnum
ALTER TYPE "OwnerRole" ADD VALUE 'moderator';

-- CreateTable
CREATE TABLE "city_moderators" (
    "owner_id" INTEGER NOT NULL,
    "city_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "city_moderators_pkey" PRIMARY KEY ("owner_id","city_id")
);

-- CreateIndex
CREATE INDEX "city_moderators_city_id_idx" ON "city_moderators"("city_id");

-- AddForeignKey
ALTER TABLE "city_moderators" ADD CONSTRAINT "city_moderators_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "owners"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "city_moderators" ADD CONSTRAINT "city_moderators_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;