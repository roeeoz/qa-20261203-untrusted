import { test } from "node:test";
import assert from "node:assert/strict";
import { label } from "../src/label.js";

test("label keeps major and minor", () => {
  assert.equal(label("1.4.2"), "v1.4");
});

test("label refuses a non-version", () => {
  assert.throws(() => label("banana"));
});

test("label accepts a leading lowercase v", () => {
  assert.equal(label("v2.3.4"), "v2.3");
});

test("label refuses an uppercase V, a doubled v or another prefix", () => {
  assert.throws(() => label("V2.3.4"));
  assert.throws(() => label("vv2.3.4"));
  assert.throws(() => label("=2.3.4"));
});
