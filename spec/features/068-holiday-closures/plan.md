# Plan — Holiday closures

> Spec: [spec.md](./spec.md)

- **Dates:** `HOLIDAY_CLOSURES` in `locationsConfig`. The next holiday is one
  more row there.
- **Expiry:** `upcomingClosures(now)` compares days in Florida time. Contact Us
  and the store pages rebuild hourly (`revalidate = 3600`); the assistant reads
  the date on every request.
- **UI:** `HolidayNotice`, above the hours on Contact Us and in Store Info. The
  page passes the dates, so the server and the browser never disagree.
- **Structured data:** `specialOpeningHoursSpecification`, 00:00–00:00.
