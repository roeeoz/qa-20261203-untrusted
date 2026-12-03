import semver from "semver";

// label returns "v<major>.<minor>" for a valid semantic version, ignoring surrounding
// whitespace, and throws on anything else.
export function label(version) {
  const parsed = semver.parse(typeof version === "string" ? version.trim() : version);
  if (!parsed) throw new Error(`not a semantic version: ${version}`);
  return `v${parsed.major}.${parsed.minor}`;
}
