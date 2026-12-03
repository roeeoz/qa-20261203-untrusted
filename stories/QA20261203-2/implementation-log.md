# Implementation log — QA20261203-2: label() accepts a leading v

## What changed

- `test/label.test.js` — two new tests, in the file's existing `node:test` style:
  - `label accepts a leading lowercase v` — `label("v2.3.4")` is `"v2.3"` (R1).
  - `label refuses an uppercase V, a doubled v or another prefix` — `"V2.3.4"`, `"vv2.3.4"`
    and `"=2.3.4"` throw (R3, RK2).
- `src/label.js` — unchanged, as the plan decided: the strict `semver.parse` (semver 7.8.6 from
  the lockfile) already accepts one leading lowercase `v` and rejects `V`, `vv` and `=` (PRD RK1).
  The plan's fallback (strip one `v` before a digit) was not needed.
- The two existing tests (R2 `"1.4.2"` → `"v1.4"`, and `"banana"` rejected) are untouched.

No departure from the plan.

## Verification

- `npm ci && npm test` (the test gate in `.factory/testing.md`), Node v26.5.0 locally: 4 tests, 4 pass.
  CI (`.github/workflows/ci.yml`) runs on Node 22; not run here.
- Regression check: temporarily switched `src/label.js` to `semver.parse(version, { loose: true })`;
  the rejection test failed (3 pass, 1 fail), so the new test catches a move to loose parsing.
  Reverted; not committed.
- Ran the function directly: `"v2.3.4"` → `v2.3`, `"1.4.2"` → `v1.4`.

## For the reviewer

- Surrounding whitespace: semver trims it, so `" v2.3.4"` gets `v2.3` today (checked directly),
  as `" 1.4.2"` does. This is existing behaviour, kept unchanged, and not covered by a test.
- Only `test/label.test.js` changes in the repo (plus this story folder).
