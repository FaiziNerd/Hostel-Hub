import { initSentry } from "./infrastructure/sentry.js";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./infrastructure/logger.js";

initSentry();

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});
