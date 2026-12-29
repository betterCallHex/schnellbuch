import { Workpool } from "@convex-dev/workpool";
import { components, internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

// Background fetches of saved pages run a few jobs at a time, however many
// bookmarks an import or a link check queues at once.
export const fetchPool = new Workpool(components.fetchPool, {
  maxParallelism: 3,
  logLevel: "WARN",
});

export async function queueTitlesAndIcons(
  ctx: MutationCtx,
  bookmarkIds: Id<"bookmarks">[]
) {
  if (bookmarkIds.length > 0) {
    await fetchPool.enqueueAction(ctx, internal.metadata.fetchBatch, {
      bookmarkIds,
    });
  }
}
