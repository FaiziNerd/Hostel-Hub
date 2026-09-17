import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import {
  analyticsCutoff,
  DEFAULT_ANALYTICS_RETENTION_DAYS,
} from "../src/modules/analytics/retention.js";

const prisma = new PrismaClient();

function option(name: string) {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const retentionDays = Number(
    option("days") ??
      process.env.ANALYTICS_RETENTION_DAYS ??
      DEFAULT_ANALYTICS_RETENTION_DAYS,
  );
  const cutoff = analyticsCutoff(retentionDays);
  const where = { createdAt: { lt: cutoff } };

  if (dryRun) {
    const [pageviews, inquiries] = await Promise.all([
      prisma.pageview.count({ where }),
      prisma.inquiry.count({ where }),
    ]);
    console.log(JSON.stringify({ dryRun: true, retentionDays, cutoff, pageviews, inquiries }));
    return;
  }

  const [pageviews, inquiries] = await prisma.$transaction([
    prisma.pageview.deleteMany({ where }),
    prisma.inquiry.deleteMany({ where }),
  ]);
  console.log(JSON.stringify({
    dryRun: false,
    retentionDays,
    cutoff,
    pageviews: pageviews.count,
    inquiries: inquiries.count,
  }));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
