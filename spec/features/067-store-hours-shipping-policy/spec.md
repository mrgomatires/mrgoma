# Spec — Store hours and shipping policy

> Feature: `067-store-hours-shipping-policy` · Status: Implemented, awaiting owner check · Created: 2026-12-28
> Branch: `feat/067-store-hours-shipping-policy`

## Why — problem & value

A customer found wrong hours on the site: it opened stores that are closed. And
web orders placed on a Sunday leave on Monday, while the site promised "same
day" with no limit. Both requests come from the client.

## Functional requirements

- **FR1:** Hours, all stores: Mon–Fri 8 AM–6 PM, Sat 8 AM–5 PM, Sun 9 AM–4 PM.
  Miami Airport, Hialeah and East Orlando close on Sunday.
- **FR2:** The store pages, Contact Us, the AI assistant and the structured data
  all show them. A closed day is said, not left out.
- **FR3:** The Terms & Conditions carry the client's shipping text, word for word.
- **FR4:** No page promises "same day" without the Sunday and holiday rule.

## Acceptance criteria (testable)

- [x] **AC1:** each store shows its own week; three say "Sun: Closed".
- [x] **AC2:** Contact Us names the three stores that close on Sunday.
- [x] **AC3:** Google gets 00:00–00:00 on Sunday for those three.
- [x] **AC4:** `/legal-policies#shipping` shows the approved text.
- [x] **AC5:** the assistant answers "are you open on Sunday?" and "if I order on
  Sunday, when does it ship?" correctly, in English and Spanish.

## Open questions

- WhatsApp says "Mon–Sat 8am–6pm" on Contact Us, but the client said the team
  answers Monday to Friday. Not changed: needs their confirmation.
- Whether Saturday is a "scheduled shipping day". The approved text doesn't say.

---

_The WHAT and WHY only. The HOW lives in [plan.md](./plan.md)._
