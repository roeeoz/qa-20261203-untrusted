import { test } from "node:test";
import assert from "node:assert/strict";
import { label, labelMajor } from "../src/label.js";

test("label keeps major and minor", () => {
  assert.equal(label("1.4.2"), "v1.4");
});

test("label refuses a non-version", () => {
  assert.throws(() => label("banana"));
});

test("labelMajor keeps only the major", () => {
  assert.equal(labelMajor("1.4.2"), "v1");
  assert.equal(labelMajor("12.0.0"), "v12");
});

test("labelMajor drops a prerelease", () => {
  assert.equal(labelMajor("2.0.0-rc.1"), "v2");
});

test("labelMajor refuses a non-version", () => {
  assert.throws(() => labelMajor("banana"), /not a semantic version: banana/);
  assert.throws(() => labelMajor("1.2"), /not a semantic version: 1\.2/);
});
