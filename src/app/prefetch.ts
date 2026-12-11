/** How long a route loader waits for its data before the page renders without it. */
const PREFETCH_BUDGET_MS = 500;

/**
 * Waits for a loader's requests, but never longer than `budget` milliseconds. A healthy API fills
 * the page before it paints (no skeleton flash); a slow or failing one (a 5xx is retried with a
 * back-off) no longer holds the whole page back. The requests keep running in the query cache:
 * each component picks its own up and shows its own loading or error state. Never throws.
 */
export async function prefetchWithin(
  requests: readonly Promise<unknown>[],
  budget = PREFETCH_BUDGET_MS,
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, budget);
  });
  await Promise.race([Promise.allSettled(requests), timeout]);
  clearTimeout(timer);
}
