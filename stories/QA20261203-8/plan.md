# Plan — QA20261203-8: label() trims surrounding whitespace

## Context

Story QA20261203-8 (epic QA20261203-7, PRD R1/R2, risks RK1/RK2). A developer who passes a
version from unclean input (a file, user input) should get the same label as without the
surrounding whitespace: `label(" 1.2.3 ")` → `"v1.2"`. Existing behaviour stays:
`label("1.4.2")` → `"v1.4"`, `label("banana")` throws. Only `src/label.js` and
`test/label.test.js` change (product owner's decision).

Repo: `roeeoz/qa-20261203-untrusted`, branch `halo/feat/qa20261203-8-20261203-124223`, target `main`.
No CLAUDE.md / AGENTS.md / docs/ / .factory/memory; `.factory/testing.md` says tests run with
`npm ci && npm test` (Node's built-in `node:test`).

## Finding (RK1)

`src/label.js` calls `semver.parse(version)`. semver 7.x (lockfile: 7.8.6) already does
`version.trim()` inside the `SemVer` constructor, so `" 1.2.3 "` very likely already returns
`"v1.2"` today. The story still asks for the trim to be in `label()` and pinned by a test, so
we make it explicit in our code rather than rely on a dependency detail. The build should
confirm this by running the new test before the code change (expected: passes already) and
note the result in the implementation log.

## Changes

### 1. `src/label.js`
Trim the input before parsing, only when it is a string (so a non-string still reaches
`semver.parse` and is rejected exactly as today, instead of throwing a `TypeError` from `.trim`):

```js
export function label(version) {
  const parsed = semver.parse(typeof version === "string" ? version.trim() : version);
  if (!parsed) throw new Error(`not a semantic version: ${version}`);
  return `v${parsed.major}.${parsed.minor}`;
}
```
- Error message and label format unchanged (out of scope to change them); the message keeps
  the original input as today.
- Update the one-line comment to mention that surrounding whitespace is ignored.
- `String.prototype.trim` removes all surrounding whitespace (space, tab, newline), matching
  the story's "רווח, הזחה, שורה חדשה".

### 2. `test/label.test.js`
Add, in the existing style (`test(...)` + `assert` from `node:assert/strict`):
- `label ignores surrounding whitespace`: `label(" 1.2.3 ")` === `"v1.2"` (the product
  owner's own example) and `label("\t1.2.3\n")` === `"v1.2"` (the published story's
  "רווח, הזחה, שורה חדשה").

Existing two tests stay untouched: they already assert exactly R2 —
`label("1.4.2")` === `"v1.4"` and `assert.throws(() => label("banana"))` — so no new R2 test.

## Decisions / assumptions (for the MR reviewer)
- Tab/newline count as surrounding whitespace. The product owner typed only "trims surrounding
  whitespace, e.g. `' 1.2.3 '`"; PRD §7 lists the tab/newline reading as an assumption "(לאישור)",
  but the published story states it, and `trim()` — the plain meaning of "trims" — does it
  anyway. The code is the same under either reading; only the `"\t1.2.3\n"` assertion depends
  on it, and it can be dropped without touching `src/label.js`.
- Non-string guard: semver 7's `parse()` catches the constructor's `TypeError` for a non-string
  and returns `null`, so today a non-string gets our `not a semantic version` Error. A plain
  `version.trim()` would turn that into a `TypeError`; the guard keeps today's behaviour.
- Whitespace inside the version (e.g. `"1. 2.3"`) and other formats (`"v1.2.3"`, `"1.2"`) are
  out of the story; no behaviour change or tests for them. Inner whitespace being out comes
  from the story and the same PRD §7 "(לאישור)" assumption, not from the product owner, and
  matches "trims surrounding".
- No README, CI or `.factory/` change — only the two files the product owner named.
- RK2: `.factory/testing.md` declares the gate `qa-missing-tool --version && npm test`;
  `qa-missing-tool` is not installed anywhere, so that gate will fail independently of this
  change. The repo's GitHub CI (`.github/workflows/ci.yml`: `npm install` + `npm test`) does
  not call that tool and is unaffected; the factory's declared gate will show as failed on the
  MR. Do not edit `.factory/testing.md` (outside the two-file scope); verify with
  `npm test` directly and record the gate failure as a tool failure in the implementation log.

## Verification
1. `npm ci`
2. Before editing `src/label.js`: add the test, run `npm test` → record whether it already
   passes (RK1).
3. Apply the `src/label.js` change, run `npm test` → all 3 tests pass.
4. `git diff --stat main...HEAD` shows only `src/label.js` and `test/label.test.js`
   (plus `stories/QA20261203-8/` — `plan.md` and `implementation-log.md` — which the
   platform, not the build, writes to the work branch; the build does not add them to its
   own commits beyond the log it is required to keep).
