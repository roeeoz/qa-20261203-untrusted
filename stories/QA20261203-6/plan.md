# Plan — QA20261203-6: `label()` accepts a build suffix

## Context

Story QA20261203-6 (epic QA20261203-5, PRD R1/R2, risk RK1): `label("1.2.3+build.5")` must return `"v1.2"`. Two things stay as they are today: `label("1.4.2")` returns `"v1.4"`, and `label("banana")` throws. The product owner allowed changes to `src/label.js` and `test/label.test.js` only.

What the code does now (read in the checkout, not yet run):
- `src/label.js` calls `semver.parse(version)`, throws when the result is null, and otherwise returns `v${major}.${minor}`.
- `package-lock.json` locks `semver` at 7.8.6. Its full-version grammar accepts build metadata (`+build.5`) and rejects a malformed build part.
- So the behaviour very likely holds already, as PRD §7 assumes. The work is to pin it with tests, and to change the code only if those tests fail.
- `test/label.test.js` has two tests today: `label("1.4.2") === "v1.4"` and `label("banana")` throws. Together they cover R2.

## Changes

1. **`test/label.test.js`**: add tests in the file's existing style (`node:test` + `node:assert/strict`). The two existing tests stay unchanged.
   ```js
   test("label ignores a build suffix", () => {
     assert.equal(label("1.2.3+build.5"), "v1.2");
     assert.equal(label("10.20.30+20130313144700"), "v10.20");
   });

   test("label refuses a malformed build suffix", () => {
     assert.throws(() => label("1.2.3+"));
     assert.throws(() => label("1.2.3+bad!!"));
   });
   ```
   - The first test covers the product owner's example. A second valid form gives a little weight to R1's "every valid version" wording.
   - The second test guards RK1: accepting a suffix must not make the function accept malformed input.

2. **`src/label.js`**: no change expected.
   - **Decision:** run the tests first. If they pass, leave the file untouched. That is the smallest diff and the easiest to undo, and the story needs the behaviour, not an edit.
   - **Only if a test fails:** fix it inside `label()` and keep full-string validation. Do not strip text at the first `+` blindly. Both new tests must pass, so malformed suffixes are still rejected.
   - Record which case happened in `stories/QA20261203-6/implementation-log.md`.

No other files are touched. Out of scope: pre-release handling, showing the suffix, README, CI and `.factory/`.

## Where this departs from what the product owner typed

- **R2 and the out-of-scope list:** these come from the PRD and the story ("existing behaviour"). The product owner did not type them. The plan honours them only by keeping the existing tests and not touching pre-release handling, so they cost nothing.
- **More than one test:** the product owner asked for "a test". The plan adds one more valid example and a malformed-suffix check, both in the allowed test file.

## Verification

- `npm ci && npm test`: all tests pass, the two existing ones and the new ones.
- **Expected gate failure:** `.factory/testing.md` declares `test-gate: npm test && qa-missing-tool --version`.
  - `qa-missing-tool` is not installed. The latest commit (bbceb93, "declared gate needs a missing program") added it. Its message says it is a QA check of how a missing program is reported.
  - So the gate is expected to fail on that step even when `npm test` passes.
  - The build does not edit `.factory/testing.md` or install the tool. Both are outside the two files the product owner allowed.
  - The build reports the `npm test` result and the gate failure separately. Whoever merges decides whether to accept that.
