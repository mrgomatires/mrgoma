# Spec — No shipping on holidays, and two more answers

> Feature: `072-holiday-shipping` · Status: Implemented, awaiting owner check · Created: 2026-12-30
> Branch: `feat/072-no-shipping-holidays`

## Why — problem & value

The client confirmed on 2026-12-30 that no orders ship on December 31 or January 1.
The site only said the stores close, so an online buyer could expect same-day
shipping. They also closed the two questions left open by `071`.

## Functional requirements

- **FR1:** Contact Us, the store pages and every available tire's page say orders
  do not ship on those days and when shipping resumes. The notice goes away by
  itself, like the one from `068`.
- **FR2:** The assistant says which day an order ships when placed around a
  closure, and when the stores reopen.
- **FR3:** All seven stores have Tesla and EV tires and service. Only the
  promotion is limited to Miami. The assistant and the Tesla guide say so.
- **FR4:** Uber and Lyft drivers who identify themselves pay $75 for an alignment.
  The assistant knows the prices on the search page's banner.

## Acceptance criteria (testable)

- [x] **AC1:** the notice names both days and "Saturday, January 2".
- [x] **AC2:** nothing shows once the closures have passed, or on a sold tire.
- [x] **AC3:** against the live model, in English and Spanish, FR2–FR4 hold.

## Out of scope

- The checkout page.
- Reading Instagram automatically: the client announces schedule changes there,
  and each new closure is still one line in `HOLIDAY_CLOSURES`.

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
