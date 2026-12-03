# Testing

Unit tests run with Node's own test runner over `src/`; they need `node_modules`
(`npm ci`) and nothing else.

test-gate: qa-missing-tool --version && npm test
