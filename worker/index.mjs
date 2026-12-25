import appWorker, {
  BucketCachePurge,
  DOQueueHandler,
  DOShardedTagCache,
} from "../.open-next/worker.js";
import { requireHttps } from "./https.mjs";
import { negotiateMarkdown } from "./markdown.mjs";
import { guardPreview } from "./preview.mjs";
import { retryContactNotifications } from "../src/lib/contact/delivery.ts";
import { rebuildEmbedDailyMetrics } from "../src/lib/embed/rollups.ts";

export { BucketCachePurge, DOQueueHandler, DOShardedTagCache };

export default {
  async fetch(request, env, ctx) {
    const guard = requireHttps(request) ?? guardPreview(request, env);
    if (guard) return guard;
    return negotiateMarkdown(request, page => appWorker.fetch(page, env, ctx));
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      retryContactNotifications(env.DB, env).catch(() => {
        console.error({ type: "contact_retry_error" });
        throw new Error("Contact retry job failed");
      })
    );

    const parsedLookback = Number.parseInt(env.EMBED_ROLLUP_LOOKBACK_HOURS || "96", 10);
    const lookbackHours = Number.isFinite(parsedLookback) ? parsedLookback : 96;

    ctx.waitUntil(
      rebuildEmbedDailyMetrics(env.DB, {
        lookbackHours,
        now: new Date(controller.scheduledTime),
      }).then((summary) => {
        console.log(
          JSON.stringify({
            type: "embed_rollup_completed",
            cron: controller.cron,
            scheduledTime: new Date(controller.scheduledTime).toISOString(),
            ...summary,
          })
        );
      })
    );
  },
};
