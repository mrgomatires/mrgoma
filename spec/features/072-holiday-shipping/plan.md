# Plan — No shipping on holidays, and two more answers

> Spec: [spec.md](./spec.md)

- **Dates:** `shipsOn` and `nextShippingDay` in `storeHours.ts`, from
  `HOLIDAY_CLOSURES`. Sundays don't ship either.
- **Notices:** a line in `HolidayNotice`; a new `HolidayShippingNote` on the tire
  page, which renders on every request, so the date is always current.
- **Assistant:** each day in the closure list carries its shipping day and
  reopening day, written out, because the model gets dates wrong on its own.
- **Tesla:** `evTires.ts`, the guide's FAQ and the campaign section of the prompt.
- **Rideshare:** `RIDESHARE_PRICES` in `brandClaims.ts`, read by the banner and
  the prompt.
