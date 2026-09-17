import "dotenv/config";
import { PrismaClient, type LaunchStatus } from "@prisma/client";

const prisma = new PrismaClient();

const VALID: LaunchStatus[] = ["planned", "beta", "live"];
const ORDER: Record<LaunchStatus, number> = { planned: 0, beta: 1, live: 2 };

const slug = process.argv[2]?.trim().toLowerCase();
const target = (process.argv[3]?.trim().toLowerCase() ?? "beta") as LaunchStatus;

async function invalidateCityCache(cityId: number, citySlug: string) {
  const url = process.env.REDIS_URL;
  if (!url) {
    console.log("REDIS_URL unset — location cache is NoopCache, nothing to invalidate.");
    return;
  }
  // Dynamic import keeps this script runnable without Redis installed locally.
  const { Redis } = await import("ioredis");
  const redis = new Redis(url, {
    lazyConnect: true,
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
  });
  try {
    await redis.connect();
    const patterns = [
      `locations:${citySlug}:*`,
      "locations:list:cities:*",
      `hostels:city:${cityId}:*`,
      "hostels:cities:*",
      "hostels:gps:*",
    ];
    let deleted = 0;
    for (const pattern of patterns) {
      let cursor = "0";
      do {
        const [nextCursor, keys] = await redis.scan(
          cursor,
          "MATCH",
          pattern,
          "COUNT",
          100,
        );
        cursor = nextCursor;
        if (keys.length) {
          deleted += await redis.del(...keys);
        }
      } while (cursor !== "0");
    }
    console.log(`Cache: invalidated ${deleted} location/search key(s).`);
  } finally {
    redis.disconnect();
  }
}

async function main() {
  if (!slug || !VALID.includes(target)) {
    console.error("Usage: npm run db:activate -- <city-slug> [beta|live]");
    console.error(`Valid statuses (forward-only): ${VALID.join(", ")}`);
    process.exit(1);
  }

  const city = await prisma.city.findUnique({ where: { slug } });
  if (!city) {
    console.error(`Unknown city slug: ${slug}`);
    console.error("Run `npm run db:seed` first to create the city rows.");
    process.exit(1);
  }

  if (ORDER[target] < ORDER[city.launchStatus]) {
    console.error(`Cannot demote ${city.name} from ${city.launchStatus} to ${target}.`);
    process.exit(1);
  }

  if (target === "live" && city.launchStatus !== "live") {
    const verified = await prisma.hostel.count({
      where: { cityId: city.id, isActive: true, isVerified: true },
    });
    if (verified < 10) {
      console.warn(
        `Heads up: ${city.name} only has ${verified} verified active listing(s). GTM gates "live" on ≥10 verified.`,
      );
    }
  }

  const updated = await prisma.city.update({
    where: { id: city.id },
    data: { launchStatus: target },
  });

  console.log(
    `${city.name} (${city.slug}): ${city.launchStatus} -> ${updated.launchStatus}.`,
  );

  if (updated.launchStatus === "beta") {
    console.log(
      `Activation in beta — SEO page already serves; student search now returns ${city.name} listings.`,
    );
  } else if (updated.launchStatus === "live") {
    console.log(`Live — consider localized marketing + city page refresh.`);
  }

  await invalidateCityCache(updated.id, updated.slug);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });