# Spec — The client's answers of December 30

> Feature: `071-client-answers` · Status: Implemented, awaiting owner check · Created: 2026-12-30
> Branch: `feat/071-client-answers`

## Why — problem & value

The assistant promised Tesla tires "from $80, installed" with 75–90 % tread. The
client confirmed on 2026-12-30 that this describes tires sold in store in Miami,
not the ones on the site. They also answered the questions left open by `065`
and `067`.

## Functional requirements

- **FR1:** The assistant quotes no price and no tread range for Tesla tires. The
  promotion is described as in store only, Miami only.
- **FR2:** Wheel alignment starts at $100, for cars from 2010 or newer; no
  high-end luxury or exotic vehicles, lifted trucks or lowered vehicles. The
  assistant and the service page say the same.
- **FR3:** "Do you carry off-lease tires?" gets the client's own answer, in
  English and Spanish.
- **FR4:** An order placed on a Saturday before 4 PM ET ships that Saturday.

## No change needed

- WhatsApp hours: Contact Us already says Mon–Sat 8am–6pm, which the client
  confirmed "for now".
- The Tesla guide stays; it never had a price.

## Acceptance criteria (testable)

- [x] **AC1:** no "$" figure or percentage in the Tesla answers.
- [x] **AC2:** the service page states price and limits, and no longer says "all
      vehicle types".
- [x] **AC3:** against the live model, the answers follow FR1–FR4. Found and
      fixed: it said Orlando services Teslas, and repeated the customer's "$80".

## Open questions (for the client — none blocks the code)

- Do the Orlando stores service Teslas? They only answered that the promotion is
  for Miami. The assistant says to call and confirm.
- The Uber/Lyft banner on the search page says "Alignment $75", below the new
  "from $100". Is the driver price still valid?

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
