import { test } from "node:test";
import assert from "node:assert/strict";
import { label } from "../src/label.js";

test("label keeps major and minor", () => {
  assert.equal(label("1.4.2"), "v1.4");
});

test("label refuses a non-version", () => {
  assert.throws(() => label("banana"));
});

test("label ignores surrounding whitespace", () => {
  assert.equal(label(" 1.2.3 "), "v1.2");
  assert.equal(label("\t1.2.3\n"), "v1.2");
});
