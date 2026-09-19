import { initSentry } from "./infrastructure/sentry.js";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./infrastructure/logger.js";

initSentry();

const app = createApp();

// Bind 0.0.0.0 so Railway/Docker healthchecks can reach the process.
app.listen(env.PORT, "0.0.0.0", () => {
  logger.info(`API listening on http://0.0.0.0:${env.PORT}`);
});
