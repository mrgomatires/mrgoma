import { beforeEach, describe, expect, it, vi } from 'vitest';

const connect = vi.hoisted(() => vi.fn());

vi.mock('@config/constants', () => ({
  DB_NAME: 'db',
  DB_PASSWORD: 'test',
  DB_USER: 'user',
  SERVER_URL: 'localhost',
}));
vi.mock('mssql', () => ({
  ConnectionPool: class {
    connect = connect;
  },
}));
vi.mock('@/utils/logger', () => ({ logger: { info: vi.fn(), error: vi.fn() } }));

describe('getPool (069)', () => {
  let getPool: typeof import('./db').getPool;
  let closePool: typeof import('./db').closePool;

  beforeEach(async () => {
    vi.resetModules();
    connect.mockReset();
    ({ getPool, closePool } = await import('./db'));
  });

  it('does not connect until a query needs it', () => {
    expect(connect).not.toHaveBeenCalled();
  });

  it('opens one pool for every request', async () => {
    const pool = {};
    connect.mockResolvedValue(pool);
    const [a, b] = await Promise.all([getPool(), getPool()]);
    expect(a).toBe(pool);
    expect(b).toBe(pool);
    expect(await getPool()).toBe(pool);
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it('tries again after a failed connection', async () => {
    const pool = {};
    connect.mockRejectedValueOnce(new Error('Failed to connect in 15000ms'));
    connect.mockResolvedValueOnce(pool);

    await expect(getPool()).rejects.toMatchObject({
      name: 'DatabaseConnectionError',
      message: 'Failed to connect in 15000ms',
    });
    expect(await getPool()).toBe(pool);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('shares one failed attempt between requests that arrive together', async () => {
    connect.mockRejectedValue(new Error('down'));
    const results = await Promise.allSettled([getPool(), getPool(), getPool()]);
    expect(results.map(r => r.status)).toEqual(['rejected', 'rejected', 'rejected']);
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it('opens a new pool after closing', async () => {
    const close = vi.fn().mockResolvedValue(undefined);
    connect.mockResolvedValue({ close });
    await getPool();
    await closePool();
    await getPool();
    expect(close).toHaveBeenCalledTimes(1);
    expect(connect).toHaveBeenCalledTimes(2);
  });
});
