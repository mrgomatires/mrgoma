# Plan — Database reconnection

> Spec: [spec.md](./spec.md)

- `src/connection/db.ts`: `getPool` opens the pool on the first query and keeps
  the promise; a rejected promise is dropped, so the next call opens a new one.
- The connection no longer opens on import. That also ends the
  `unhandledRejection` it logged when it failed before any query awaited it.
- No retry inside a request: an attempt can take 15 s, and the visitor would wait
  for each one.
- `mssql` already replaces connections that drop once the pool is open.
- **Trade-off:** while the database is down, each new request waits for its own
  attempt (up to 15 s) instead of failing at once.
