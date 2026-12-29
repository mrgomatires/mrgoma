# Spec — Database reconnection

> Feature: `069-db-reconnect` · Status: Implemented, awaiting owner check · Created: 2026-12-28
> Branch: `feat/069-db-reconnect`

## Why — problem & value

When a server instance failed its first connection to SQL Server, it kept that
failure and failed every query until Vercel replaced it. The logs show the
timeout ("Failed to connect … in 15000ms") from 17 to 175 times a day in
December 2026.

## Functional requirements

- **FR1:** after a failed connection, the next request tries again.
- **FR2:** requests that arrive together share one attempt.
- **FR3:** a working connection behaves as before: one pool per instance.

## Acceptance criteria (testable)

- [x] **AC1:** with the database down and then back, the same running server
      answers again without a restart.
- [x] **AC2:** several simultaneous requests open one pool.

## Out of scope

- Why the database is slow to accept connections, its timeouts and pool size.
- Automatic traffic on `/tires/used`.

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
