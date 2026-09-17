-- Featured listings always apply. PostGIS is enabled when the extension exists
-- (docker-compose / production). Embedded Postgres and alpine CI stay on Haversine.

ALTER TABLE "hostels"
ADD COLUMN IF NOT EXISTS "is_featured" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS "hostels_is_featured_idx"
ON "hostels" ("is_featured");

DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS postgis;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'PostGIS extension not available; nearby search will use Haversine';
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'postgis') THEN
    ALTER TABLE "hostels"
    ADD COLUMN IF NOT EXISTS "location" geography(Point, 4326);

    UPDATE "hostels"
    SET "location" = ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)::geography
    WHERE "location" IS NULL;

    CREATE INDEX IF NOT EXISTS "hostels_location_gix"
    ON "hostels"
    USING GIST ("location");

    CREATE OR REPLACE FUNCTION hostel_sync_location()
    RETURNS trigger AS $fn$
    BEGIN
      NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
      RETURN NEW;
    END;
    $fn$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS hostel_sync_location_trg ON "hostels";
    CREATE TRIGGER hostel_sync_location_trg
    BEFORE INSERT OR UPDATE OF latitude, longitude
    ON "hostels"
    FOR EACH ROW
    EXECUTE FUNCTION hostel_sync_location();
  END IF;
END $$;
