# Plan — Finish background cache refreshes

> Spec: [spec.md](./spec.md)

- **Cause:** Next 16.3.0 (`app-render.js`) hands the pending refreshes to
  `waitUntil` when it creates the response. Parts behind `loading.tsx` or
  `Suspense` render later, so the refreshes they start are not included.
- `src/repositories/cachedQuery.ts`: same arguments as `unstable_cache`. On the
  first cached read of a request it registers one `after()` that waits for every
  pending refresh, including the save.
- The four repositories that cache use it: other sizes, tire sets, catalog lists
  and the used landing. A test keeps `unstable_cache` out of the rest.
- **Trade-off:** the list of pending refreshes is internal to Next
  (`work-async-storage.external`). No public API tells when an entry is saved.
  Check this file on every Next upgrade; type-check fails if the field goes away.
- **Cost:** the server stays up for the length of the refresh, about 0.5–1.4 s, on
  the visits that trigger one.
