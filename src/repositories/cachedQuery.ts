import { unstable_cache } from 'next/cache';
import { workAsyncStorage } from 'next/dist/server/app-render/work-async-storage.external';
import { after } from 'next/server';

/**
 * `unstable_cache` for queries a **page** reads (070).
 *
 * An expired entry is served as it is and refreshed in the background. Next asks
 * the platform to wait for that refresh, but it makes the list before the parts
 * behind a `loading.tsx` or `Suspense` render, so a refresh they start is left
 * out. Vercel then paused the server halfway, and the query failed as a timeout
 * when the next visit woke it.
 *
 * `after` runs once the whole page is sent, when every refresh is on the list,
 * and Vercel waits for it. The list itself is internal to Next: there is no
 * public way to wait for the refreshed entry to be *saved*, not just queried.
 */
type WorkStore = NonNullable<ReturnType<typeof workAsyncStorage.getStore>>;

/** Requests that already wait: one page reads several cached queries. */
const waiting = new WeakSet<WorkStore>();

function waitForRefreshes(): void {
  const store = workAsyncStorage.getStore();
  // Prerendering waits for its refreshes by itself.
  if (!store || store.isStaticGeneration || waiting.has(store)) return;
  waiting.add(store);
  after(async () => {
    await Promise.allSettled(Object.values(store.pendingRevalidates ?? {}));
  });
}

export function cachedQuery<A extends unknown[], R>(
  query: (...args: A) => Promise<R>,
  keyParts: string[],
  options: { revalidate: number; tags: string[] }
): (...args: A) => Promise<R> {
  const cached = unstable_cache(query, keyParts, options);
  return (...args) => {
    waitForRefreshes();
    return cached(...args);
  };
}
