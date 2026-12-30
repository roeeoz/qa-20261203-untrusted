import semver from "semver";

// label returns "v<major>.<minor>" for a valid semantic version, and throws on anything else.
export function label(version) {
  const parsed = semver.parse(version);
  if (!parsed) throw new Error(`not a semantic version: ${version}`);
  return `v${parsed.major}.${parsed.minor}`;
}

// labelMajor returns "v<major>" for a valid semantic version, and throws on anything else.
export function labelMajor(version) {
  const parsed = semver.parse(version);
  if (!parsed) throw new Error(`not a semantic version: ${version}`);
  return `v${parsed.major}`;
}
