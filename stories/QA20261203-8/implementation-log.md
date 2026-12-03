# Implementation log — QA20261203-8: label() trims surrounding whitespace

## What changed
- `src/label.js`: `label()` trims a string input before `semver.parse`
  (`typeof version === "string" ? version.trim() : version`). A non-string still reaches
  `semver.parse` and gets the same `not a semantic version` Error as before, not a `TypeError`.
  Label format and error message unchanged (the message still shows the original input).
- `test/label.test.js`: new test `label ignores surrounding whitespace` —
  `" 1.2.3 "` → `"v1.2"` and `"\t1.2.3\n"` → `"v1.2"`. The two existing tests (R2:
  `"1.4.2"` → `"v1.4"`, `"banana"` throws) are untouched.

Only those two files changed, as the story requires. Built as the plan says; no departures.

## What I ran
- `npm ci`, then added the test **before** changing `src/label.js` and ran `npm test`:
  3/3 passed. This confirms RK1 — semver 7 already trims inside its constructor, so the
  behaviour existed; the change makes it explicit in `label()` and the test pins it.
- After the code change, `npm test`: 3/3 pass.
- Ran the function directly: `" 1.2.3 "` → `v1.2`, `"1.4.2"` → `v1.4`; `"banana"`, `42`,
  `null` and `"1. 2.3"` (inner whitespace, out of scope) all throw `Error: not a semantic version: …`.

## Open / not verified
- RK2: `.factory/testing.md` declares the gate `qa-missing-tool --version && npm test`.
  `qa-missing-tool` is not installed here (`command not found`, exit 127), so that gate fails
  regardless of this change. `npm test` itself passes. `.factory/testing.md` was not edited
  (outside the story's two-file scope). The GitHub CI (`npm install && npm test`) does not use
  that tool.
- Treating tab/newline as surrounding whitespace follows the published story; the PRD §7 lists
  it as an assumption awaiting the product owner's confirmation. Only the `"\t1.2.3\n"`
  assertion depends on it.
