# Implementation log — QA20261203-6: `label()` accepts a build suffix

## What was done

- `test/label.test.js`: added two tests, exactly as the plan wrote them. The two existing tests are unchanged.
  - `label ignores a build suffix`: `"1.2.3+build.5"` → `"v1.2"` (the product owner's example) and `"10.20.30+20130313144700"` → `"v10.20"`.
  - `label refuses a malformed build suffix`: `"1.2.3+"` and `"1.2.3+bad!!"` throw (guards RK1).
- `src/label.js`: **not changed**. The plan said to run the tests first and edit the code only if one failed. All of them passed against the current code: `semver.parse` (semver 7.8.6, locked in `package-lock.json`) already accepts build metadata and rejects a malformed build part. The PRD §7 assumption holds, so this story only pins the behaviour with tests.
- No other file is touched. There are no departures from the plan.

## What was run (Node v26.5.0, locally)

- `npm ci` then `npm test`: 4 tests, 4 pass, 0 fail.
- Called `label()` directly: `"1.2.3+build.5"` → `v1.2`, `"1.4.2"` → `v1.4`, `"banana"` → throws `not a semantic version: banana`.
- The declared gate in `.factory/testing.md` (`npm test && qa-missing-tool --version`): `npm test` passes, then the gate **fails** with exit 127 (`qa-missing-tool: command not found`).
  - The plan expected this. Commit bbceb93 added the missing program on purpose, as a QA check.
  - It is not caused by this change. The fix (edit `.factory/testing.md` or install the tool) is outside the two files the product owner allowed, so the build left it alone. The person merging decides.

## Not verified

- The GitHub Actions CI run (`.github/workflows/ci.yml`, Node 22, `npm install && npm test`). It runs on the merge request, and its result at the head commit is the record.

## Fix round 1 — finding `RTS-test-gate` (left open on purpose)

The gate `harel-gates:run-test-scripts` reported `npm test && qa-missing-tool --version` failing with exit 127, as a blocker. **This finding is left open on purpose, and no commit was made for it.** Reasons:

- **The failing step is not this change's code or tests.** In the gate's own output, `npm test` passes all 4 tests. Only the next step, `qa-missing-tool --version`, fails: `command not found`.
- **It fails the same way on the base.** The gate says the base output "differs", but the only difference is the test count: the base has 2 tests and this branch has 4. On `origin/main` (bbceb93) the gate ends in the same `qa-missing-tool: command not found`. Commit bbceb93 added that call on purpose, as a QA check ("the declared test gate now calls a program no pod has").
- **Neither possible fix is in scope.**
  - Editing `.factory/testing.md` would remove or weaken the declared check. The finding itself forbids that, and the product owner limited this story to `src/label.js` and `test/label.test.js`.
  - Installing the program is not something a commit can do, and no such program exists to install.
  - Changing `src/label.js` or the tests cannot make an absent program appear.

**Decision for the person merging:** fix or drop the `qa-missing-tool` step in `.factory/testing.md` on `main`, outside this story, or accept the open gate.
