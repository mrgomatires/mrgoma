# Results — Every deploy is built from scratch

> Feature: `062-turbopack-build-cache-off` · Measured: 2026-11-23 · Next 16.3.0 ·
> local machine (macOS, 14 build workers)

## The incident (2026-11-22)

| Deploy | Source | `buildingAt` → `ready` | Stylesheet |
| ------ | ------ | ---------------------- | ---------- |
| `dpl_4eVsqat1ewNtsXU3w1w8y4NDgNwU` | git push of `69a02f5`, Vercel build cache restored | **67 s** | `globals.css` from 048 — comparison window unstyled |
| `dpl_H4t1dPnxYmQhmjsBafG3J8TUQ8Pr` | owner's Redeploy **without** build cache | **80 s** | correct (124 KB, every rule) |

Durations come from the Vercel API (`buildingAt` and `ready` of each
deployment). A build with no cache at all cost 13 s more, far below the 5 min
limit (AC7).

## Local reproduction

The same sequence was used each time:

1. Run a build.
2. Append `.__062-marker{color:red}` to `src/app/globals.css`.
3. Delete everything in `.next` except `cache` (what Vercel restores).
4. Build again.
5. Look for the marker in `.next/static/chunks/*.css`.
6. Revert the marker. `git diff src/app/globals.css` is empty afterwards.

| Run | Turbopack build cache | `.next/cache/turbopack` | Compile | Whole `npm run build` | Marker in CSS |
| --- | --------------------- | ----------------------- | ------- | --------------------- | ------------- |
| T1 clean build | on (today) | written, 150 MB | 3.6 s | 23.9 s | — |
| T2 rebuild after the change | on (today) | reused | 0.9 s | 18.4 s | **yes** — `0q6gr_monm3n1.css` |
| T6 clean build | **off** | **not created** | 2.8 s | 22.6 s | — |
| T6 rebuild after the change | **off** | **not created** | 2.7 s | 20.9 s | **yes** — `0q6gr_monm3n1.css` |

- **AC2: not reproduced locally.** With the cache on, a single change to
  `globals.css` did reach the CSS. The Vercel failure needs something local
  doesn't have, such as a fresh clone, a cache from another release (048 → 061
  spanned 13 merges) or Vercel's restore. As the owner decided (2026-11-23), the
  feature closes on the deploy evidence (AC3). The fix stands regardless: with
  the option off, Turbopack has no build cache to reuse.
- **AC1 met.** With the option off, the second build compiled the change, and
  `.next/cache` held only `fetch-cache`. Nothing was written, so nothing can be
  restored next time.
- **Cost of the change, locally:**
  - A rebuild goes from 0.9 s to 2.7 s of compile, about 2.5 s on the whole
    build.
  - A clean build is the same (3.6 s vs 2.8 s compile, which is noise).
- **Build output:** it now lists `- Experiments (use with caution): ⨯
  turbopackFileSystemCacheForBuild`. That is cosmetic: the ⨯ means "turned off".

## `next dev` keeps its cache (AC4)

Request: `GET /tires`, first hit after the server is ready. The first start was
from an empty `.next`; the second was a restart that kept `.next`.

| Start | `.next/dev/cache/turbopack` | Next.js time (compile) | Total |
| ----- | --------------------------- | ---------------------- | ----- |
| First (empty `.next`) | created, 91 MB | 1458 ms | 3.7 s |
| Second (restart) | reused | **149 ms** | 2.8 s |

The dev option is untouched, and the guard checks that it is not turned off.

## What ships is unchanged (AC9, FR6)

`npm run perf:budget` after a clean build:

| | Before (T1, cache on) | After (T8, cache off) |
| --- | --- | --- |
| sharedFirstLoadJs | 165.9 KB | 165.9 KB |
| totalClientJs | 696.5 KB | 696.5 KB |
| shopperPageJs | 215.1 KB | 215.1 KB |
| CSS chunks | `2jtcg82k7-jlp.css` 127 015 B · `32vb43e1k7_dl.css` 2 111 B | identical names and sizes |

`.compare-dialog` and `.quick-chips` are both in `2jtcg82k7-jlp.css`. Same file
names means byte-identical content, so browsers keep their cached copies too.

## Guard (AC5, AC6)

`src/turbopackBuildCache.guard.test.ts` checks four things:

- the build option is `false`;
- the dev option is not `false`;
- Next's `config-schema.js` still validates the option;
- Next's `turbopack-build/impl.js` still reads it into `persistentCaching`.

How it was tested:

- **Written first (T3):** it failed only on the first check before
  `next.config.mjs` was changed.
- **Flipped (T5):** set to `true`, then deleted. Both failed with "062: Turbopack
  build cache must stay off — on 22 Nov 2026 a cached Vercel build shipped a
  stale globals.css". Restored afterwards.

## Production deploy (2026-11-24)

The deploy was `dpl_A49nEkSxkq9fuFJnpfZuuwiy1c57`, commit `6db7b09` (merge of PR #223).
Its state is READY.

**Build log:**

- `Restored build cache from previous deployment (H4t1dPnxYmQhmjsBafG3J8TUQ8Pr)`.
  The checkbox was left ticked, and Vercel's caches applied as expected.
- `- Experiments (use with caution): ⨯ turbopackFileSystemCacheForBuild`. The
  option is active.
- `✓ Compiled successfully in 9.9s`. On 22 Nov, with the reused cache, it was
  7.7 s.
- `Build Completed in /vercel/output [51s]`.
- `Uploading build cache [376.14 MB]`, done in 7.0 s. The cache Vercel saves
  still contains the `.next/cache/turbopack` that H4t1 wrote with the cache on.
  Next no longer reads it.

**Duration (AC7):** **63.7 s** `buildingAt` → `ready`. That is below the 67 s of
the cached deploy on 22 Nov and the 80 s of the redeploy without cache, and far
under the 5 min limit.

**Post-deploy check (AC3, AC8)**, following `spec/tech-stack.md`. It was run
from the browser on `www.mrgomatires.com`, browse-only.

1. The deployment is the right one: READY, commit `6db7b09`, aliased to
   `www.mrgomatires.com`.
2. The published stylesheet `1uywjn3s59jcw.css` is **127 015 B**, the same size
   as the local build. It contains `.compare-dialog`, `.compare-table`,
   `.quick-chips`, `.size-picker-panel`, `.compare-tray` and `.search-ready`.
3. The screens were opened for real:
   - **`/tires`:** quick chips styled. Two tires were ticked to compare; the
     tray is styled. The comparison window opened with its cards, switch, table
     and "BEST" badges styled. The tray was cleared afterwards.
   - **Home:** the size picker ("Choose the width" panel with grouped widths)
     is styled.
4. **Runtime errors** since the deploy: none.

**Found on the way, not caused by 062:**

- One tire's photo, `DSC00052.JPG` on `www.usedtires.online`, answers **404**
  through `/_next/image`.
- The comparison window shows it as a broken image. The tray shows an empty
  thumbnail.
- The catalog card for the same tire shows the generic photo instead.
- The comparison window has no fallback for a missing photo. This is a
  candidate for a small follow-up.

**Still open:**

- **T14 (second half):** time the next ordinary deploy to see the
  steady-state cost.
- **Optional:** one redeploy without build cache would drop the stale 376 MB
  cache. Not urgent: Next ignores it, and the upload took only 7 s.

## Acceptance criteria

| AC | Status | Evidence |
| -- | ------ | -------- |
| AC1 | ✅ | T6: marker compiled; no Turbopack cache written |
| AC2 | ✅ recorded | T2: **not reproduced locally**; closing on AC3 (owner's decision) |
| AC3 | ✅ | deploy `6db7b09`: option active in the log; published CSS has every rule |
| AC4 | ✅ | dev restart 1458 → 149 ms |
| AC5 | ✅ | guard fails with the setting flipped or deleted |
| AC6 | ✅ | guard checks Next's schema and build code for the option |
| AC7 | ✅ | 63.7 s (< 5 min); next ordinary deploy still to be timed |
| AC8 | ✅ | post-deploy check run on 2026-11-24, outcome above |
| AC9 | ✅ | JS and CSS identical; DoD below |
