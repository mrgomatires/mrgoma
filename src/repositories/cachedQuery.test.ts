import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { workAsyncStorage } from 'next/dist/server/app-render/work-async-storage.external';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { cachedQuery } from './cachedQuery';

// Next reads this global when its store module loads; jsdom does not have it.
const after = await vi.hoisted(async () => {
  const { AsyncLocalStorage } = await import('node:async_hooks');
  Object.assign(globalThis, { AsyncLocalStorage });
  return vi.fn();
});

vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock('next/server', () => ({ after }));

type Store = Parameters<typeof workAsyncStorage.run>[0];
const request = (fields: Partial<Store> = {}) =>
  ({ isStaticGeneration: false, ...fields }) as Store;

const read = cachedQuery(async (n: number) => n * 2, ['double'], { revalidate: 60, tags: ['t'] });

describe('cachedQuery (070)', () => {
  beforeEach(() => after.mockReset());

  it('returns what the query returns', async () => {
    expect(await workAsyncStorage.run(request(), () => read(4))).toBe(8);
  });

  it('waits for the refreshes that start after the read, failed ones included', async () => {
    const store = request();
    await workAsyncStorage.run(store, () => read(1));

    let finish = () => {};
    store.pendingRevalidates = {
      slow: new Promise<void>(resolve => (finish = resolve)),
      failed: Promise.reject(new Error('timeout')),
    };
    let done = false;
    const task = after.mock.calls[0][0]().then(() => (done = true));

    await new Promise(resolve => setTimeout(resolve, 5));
    expect(done).toBe(false);
    finish();
    await task;
    expect(done).toBe(true);
  });

  it('asks once per request, however many queries the page reads', async () => {
    await workAsyncStorage.run(request(), () => Promise.all([read(1), read(2)]));
    await workAsyncStorage.run(request(), () => read(3));
    expect(after).toHaveBeenCalledTimes(2);
  });

  it('does nothing while prerendering or outside a request', async () => {
    await workAsyncStorage.run(request({ isStaticGeneration: true }), () => read(1));
    await read(1);
    expect(after).not.toHaveBeenCalled();
  });

  it('is what every repository uses to cache', () => {
    const dir = join(process.cwd(), 'src/repositories');
    const direct = readdirSync(dir)
      .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'cachedQuery.ts')
      .filter(f => readFileSync(join(dir, f), 'utf8').includes('unstable_cache('));
    expect(direct).toEqual([]);
  });
});
