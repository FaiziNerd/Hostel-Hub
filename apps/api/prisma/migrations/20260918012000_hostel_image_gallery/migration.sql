ALTER TABLE "hostel_images" ADD COLUMN "storage_key" TEXT;

CREATE INDEX "hostel_images_hostel_id_order_index_idx"
ON "hostel_images"("hostel_id", "order_index");

CREATE UNIQUE INDEX "hostel_images_one_primary_per_hostel"
ON "hostel_images"("hostel_id")
WHERE "is_primary" = true;
