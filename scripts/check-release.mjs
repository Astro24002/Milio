import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const projectRoot = fileURLToPath(new URL("../", import.meta.url));
export const readJson = (filename) =>
  JSON.parse(readFileSync(path.join(projectRoot, filename), "utf8"));

export function validateRelease(tag = process.env.RELEASE_TAG) {
  const { version } = readJson("package.json");
  assert.match(
    version,
    /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/,
    "Use a SemVer release version without build metadata.",
  );
  const cargo = readFileSync(
    path.join(projectRoot, "src-tauri/Cargo.toml"),
    "utf8",
  );
  assert.equal(
    cargo.match(/^version\s*=\s*"([^"]+)"/m)?.[1],
    version,
    "package.json and Cargo.toml versions must match.",
  );
  assert.equal(
    readJson("src-tauri/tauri.conf.json").version,
    "../package.json",
    "Tauri must read its version from package.json.",
  );
  const lock = readFileSync(path.join(projectRoot, "src-tauri/Cargo.lock"), "utf8");
  const lockedApp = lock.split("[[package]]").find((entry) =>
    /^name = "milio-workbench"$/m.test(entry),
  );
  assert.equal(
    lockedApp?.match(/^version = "([^"]+)"/m)?.[1],
    version,
    "Update Cargo.lock after changing the app version: cargo generate-lockfile --manifest-path src-tauri/Cargo.toml",
  );
  if (tag) assert.equal(tag, `v${version}`, `Release tag must be v${version}.`);
  return version;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    console.log(
      `Release configuration valid: v${validateRelease(process.argv[2] || process.env.RELEASE_TAG)}`,
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
