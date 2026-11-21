import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseDir = path.join(__dirname, "../../.data/pg");

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "hostel",
  password: "hostel",
  port: 5432,
  persistent: true,
  // initdb otherwise copies the host's OS locale (e.g. en_GB.UTF-8) into the
  // cluster, and Postgres then refuses to start on a machine without it.
  // The builtin provider (PG 17+) gives Unicode-aware C.UTF-8 behaviour on
  // Linux, macOS and Windows alike, and --locale=C keeps lc_* settings portable.
  initdbFlags: [
    "--locale-provider=builtin",
    "--builtin-locale=C.UTF-8",
    "--locale=C",
    "--encoding=UTF8",
  ],
});

function alreadyInitialised() {
  return fs.existsSync(path.join(databaseDir, "PG_VERSION"));
}

function clearStalePid() {
  const pidFile = path.join(databaseDir, "postmaster.pid");
  if (!fs.existsSync(pidFile)) return;
  const firstLine = fs.readFileSync(pidFile, "utf8").split(/\r?\n/)[0]?.trim();
  const pid = Number(firstLine);
  if (!Number.isFinite(pid) || pid <= 0) {
    fs.unlinkSync(pidFile);
    return;
  }
  try {
    process.kill(pid, 0);
    // Process exists — leave the pid file alone; start() will report if busy.
  } catch {
    fs.unlinkSync(pidFile);
    console.log("Removed stale postmaster.pid");
  }
}

async function main() {
  console.log("Using embedded Postgres at", databaseDir);

  if (!alreadyInitialised()) {
    console.log("Initialising new cluster...");
    await pg.initialise();
  } else {
    console.log("Cluster already initialised");
    clearStalePid();
  }

  await pg.start();

  try {
    await pg.createDatabase("hostel_hub");
    console.log("Created database hostel_hub");
  } catch {
    console.log("Database hostel_hub already exists (ok)");
  }

  console.log("PostgreSQL ready: postgresql://hostel:hostel@localhost:5432/hostel_hub");
  console.log("Keep this process running. Ctrl+C to stop.");

  const stop = async () => {
    console.log("\nStopping Postgres...");
    await pg.stop();
    process.exit(0);
  };
  process.on("SIGINT", () => void stop());
  process.on("SIGTERM", () => void stop());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
