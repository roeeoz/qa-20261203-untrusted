import { test } from "node:test";
import assert from "node:assert/strict";
import { label } from "../src/label.js";

test("label keeps major and minor", () => {
  assert.equal(label("1.4.2"), "v1.4");
});

test("label refuses a non-version", () => {
  assert.throws(() => label("banana"));
});

test("label ignores a build suffix", () => {
  assert.equal(label("1.2.3+build.5"), "v1.2");
  assert.equal(label("10.20.30+20130313144700"), "v10.20");
});

test("label refuses a malformed build suffix", () => {
  assert.throws(() => label("1.2.3+"));
  assert.throws(() => label("1.2.3+bad!!"));
});
