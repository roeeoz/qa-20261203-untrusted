# Plan — QA20261203-2: label() accepts a leading v

## Context

Story QA20261203-2 (epic QA20261203-1): `label()` in `src/label.js` must also return a label
for a version written with one leading lowercase `v` (`"v2.3.4"` → `"v2.3"`), keep today's
result for plain versions (`"1.4.2"` → `"v1.4"`), and keep rejecting non-versions
(`"banana"`, `"V2.3.4"`, `"vv2.3.4"`, `"=2.3.4"`) — PRD R1–R3, risks RK1/RK2. The product
owner limited the change to two files: `src/label.js` and `test/label.test.js`.

## What the code does today (checked while planning)

- `src/label.js`: `const parsed = semver.parse(version); if (!parsed) throw …; return \`v${parsed.major}.${parsed.minor}\`;`
  — strict parse, no `loose` option.
- `package.json` depends on `semver ^7.6.3`; `package-lock.json` locks `7.8.6`.
- `test/label.test.js` holds two tests today: `assert.equal(label("1.4.2"), "v1.4")` (R2) and
  `assert.throws(() => label("banana"))` (R3).
- semver 7.8.6, run on the story's inputs while planning:

  | input | strict `parse` (used today) | loose `parse` |
  | --- | --- | --- |
  | `"v2.3.4"` | 2.3.4 | 2.3.4 |
  | `"1.4.2"` | 1.4.2 | 1.4.2 |
  | `"banana"` | null | null |
  | `"V2.3.4"` | null | null |
  | `"vv2.3.4"` | null | 2.3.4 |
  | `"=2.3.4"` | null | 2.3.4 |
  | `" v2.3.4"` | 2.3.4 | 2.3.4 |

So R1, R2 and R3 already hold today (the PRD's RK1). The story's value is the tests that lock
this behaviour in.

## Approach

1. **Add two tests** to `test/label.test.js`, in the file's existing style (`node:test`
   `test(...)` + `assert/strict`, one behaviour per test):
   - `label accepts a leading lowercase v` — `assert.equal(label("v2.3.4"), "v2.3")` (R1; the
     "בדיקה חדשה ל-v בהתחלה" the story names).
   - `label refuses an uppercase V, a doubled v or another prefix` — `assert.throws` for each
     of `"V2.3.4"`, `"vv2.3.4"`, `"=2.3.4"` (R3; PRD RK2 says these are checked before
     delivery). It also catches a future switch to loose parsing, which would accept `vv` and `=`.
   - Leave the two existing tests unchanged; they cover R2 and `"banana"`.
2. **Leave `src/label.js` unchanged.** Run `npm ci && npm test`; all four tests are expected to pass.
   No comment edit and no own `v`-stripping: the behaviour comes from semver's strict parse.
3. **Fallback, only if the leading-`v` test unexpectedly fails** (e.g. a different semver
   resolves): in `src/label.js`, strip one `v` only when the next character is a digit
   (`/^v\d/.test(version) ? version.slice(1) : version`, guarding non-strings), then parse
   strictly. That keeps `"vv2.3.4"` rejected (its second character is `v`, not a digit). Re-run all tests.

## Decisions & assumptions (for the MR reviewer)

- The function already accepts a leading lowercase `v`, so this change adds tests only.
  PRD RK1 says this is fine.
- Lowercase `v` only (PO, 2026-12-03 11:14Z). The rejection list (`V`, `vv`, `=`) and testing
  it come from the PRD (R3, RK2) and the published story. The PO typed only "add a test for it".
  The rejection test is kept because the story lists those inputs and it costs one test.
- Leading/trailing whitespace: semver trims it, so `" v2.3.4"` gets a label today, as `" 1.4.2"`
  does. This is today's behaviour, kept unchanged ("כמו היום"), not an R3 gap. Name it in the MR
  description.
- Nothing else touched: README, label format, CI, package files.

## Files

- `test/label.test.js` — two new tests. No other file in the repo changes, apart from what the
  platform keeps in `stories/QA20261203-2/`.

## Verification

- `npm ci && npm test` — the test gate in `.factory/testing.md`. `.github/workflows/ci.yml` runs
  `npm install && npm test` on Node 22. All four tests pass.
- Check that the new tests catch regressions: temporarily switch to `semver.parse(version, { loose: true })`.
  The `"vv2.3.4"` and `"=2.3.4"` assertions must fail. Revert; do not commit.
- `git diff --stat main...HEAD` shows only `test/label.test.js` (plus `stories/QA20261203-2/`).
