// MapLibre GL 6 loads its web worker from a URL computed at runtime, which
// bundlers (Turbopack/webpack) can't see, so the file never reaches the build.
// Copy it into public/vendor before dev/build; hostel-map.tsx points
// setWorkerUrl() at it. The version in the name busts caches on upgrades.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const pkgPath = require.resolve("maplibre-gl/package.json");
const { version } = JSON.parse(readFileSync(pkgPath, "utf8"));
const source = join(dirname(pkgPath), "dist", "maplibre-gl-worker.mjs");
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "vendor");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, `maplibre-gl-worker-${version}.mjs`));
console.log(`maplibre worker ${version} -> public/vendor`);
