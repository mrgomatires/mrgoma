# Plan — Store hours and shipping policy

> Spec: [spec.md](./spec.md)

- **Hours:** two sets in `locationsConfig` (`DEFAULT_HOURS`,
  `CLOSED_SUNDAY_HOURS`). Everything else already derives from them.
- **`storeHours.ts`:** `formatHours` adds the closed days; `chainWeeklyHours`
  gives Contact Us the usual hours plus the stores that differ, by name.
- **Structured data:** closed days as 00:00–00:00, Google's documented form.
- **Shipping:** `SHIPPING_POLICY` and `SHIPPING_SCHEDULE` in `brandClaims.ts`,
  used by the legal page, home, about, new tires and the assistant. The site had
  no Shipping Policy section, so it is a point of the Terms, right after "Terms
  of Sale": customers accept those Terms at checkout.
