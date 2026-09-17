import { Prisma } from "@prisma/client";
import type { NearbyQuery } from "@hostel-hub/shared";

export function haversineKmSql(query: NearbyQuery) {
  return Prisma.sql`(
    6371 * acos(
      least(1.0, greatest(-1.0,
        cos(radians(${query.lat})) * cos(radians(h.latitude))
        * cos(radians(h.longitude) - radians(${query.lng}))
        + sin(radians(${query.lat})) * sin(radians(h.latitude))
      ))
    )
  )`;
}

export function postgisDistanceKmSql(query: NearbyQuery) {
  return Prisma.sql`(
    ST_Distance(
      COALESCE(
        h.location,
        ST_SetSRID(ST_MakePoint(h.longitude, h.latitude), 4326)::geography
      ),
      ST_SetSRID(ST_MakePoint(${query.lng}, ${query.lat}), 4326)::geography
    ) / 1000.0
  )`;
}

export function isPostgisUnavailable(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /postgis|function st_|type "geography"|column "location"/i.test(message);
}
