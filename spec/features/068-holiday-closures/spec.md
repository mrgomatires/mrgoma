# Spec — Holiday closures

> Feature: `068-holiday-closures` · Status: Implemented, awaiting owner check · Created: 2026-12-28
> Branch: `feat/068-holiday-closures`

## Why — problem & value

Google shows the seven stores closed on December 31 and January 1. The site
showed the usual hours, so a customer could drive to a closed store.

## Functional requirements

- **FR1:** Contact Us and every store page say which days the stores close.
- **FR2:** The notice goes away by itself: each day until it ends in Florida.
- **FR3:** The assistant and the store pages' structured data say the same.

## Acceptance criteria (testable)

- [x] **AC1:** both dates show on Contact Us and the 7 store pages.
- [x] **AC2:** on January 2 nothing shows, with no deploy.
- [x] **AC3:** the assistant answers "are you open on December 31?" with closed.

## Open questions

- Whether orders ship on December 31. The shipping policy covers "holidays", and
  the client has not said if that day is one.

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
