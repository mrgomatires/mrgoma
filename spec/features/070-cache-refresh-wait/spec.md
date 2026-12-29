# Spec — Finish background cache refreshes

> Feature: `070-cache-refresh-wait` · Status: Implemented, awaiting owner check · Created: 2026-12-29
> Branch: `feat/070-cache-refresh-wait`

## Why — problem & value

Tire pages show "other sizes" and tire sets from a cache that refreshes in the
background when it expires. Vercel paused the server as soon as the page was sent,
with the refresh halfway, and the next visit woke it to a timeout. Of the 325
errors reviewed for the 24 hours to 2026-12-29, 193 were this. Until a refresh
finished, visitors kept getting the older data.

Evidence: 60 failures read on 2026-12-29 surfaced 27–428 ms after the *next* visit
began, and "lasted" 15 s to 5 min for queries that take about 0.5–1.4 s.

## Functional requirements

- **FR1:** a refresh that a page starts finishes, and is saved, before the server
  pauses.
- **FR2:** the visitor doesn't wait for it.
- **FR3:** what is cached, and for how long, doesn't change.

## Acceptance criteria (testable)

- [x] **AC1:** asked to stop the instant a page with expired data is delivered, the
      server first finishes the refresh. Before the change it did not.
- [ ] **AC2:** in production, "revalidating cache" errors nearly disappear
      (baseline: 193 in 24 hours).

## Out of scope

- The queries, the pool size and the timeouts.
- Caches read only by API routes, where Next already waits.

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
