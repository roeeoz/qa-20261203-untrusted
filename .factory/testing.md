# Testing

The repository has one test suite: the `node:test` unit tests in `test/`
(today only `test/label.test.js`, which covers `label` and `labelMajor` in
`src/label.js`).

- Run everything from the repository root: `npm install && npm test`
  (`npm test` runs `node --test "test/**/*.test.js"`).
- Run one file: `node --test test/label.test.js`.

Where it runs:

- The build session can run it: it needs only Node and the `semver`
  dependency that `npm install` brings in.
- The factory's test gate runs it after the session, on the merge request, as
  the `unit` layer below (`runBy: local`).
- CI also runs it: `.github/workflows/ci.yml` runs `npm install` then
  `npm test` on Node 22, on every pull request and on pushes to `main`.

There is no lint, type-check or end-to-end suite.

<!-- halo:test-layers -->
```json
{"layers": [
  {"id": "unit", "command": "npm test", "runBy": "local"}
]}
```
