import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  collectInstaller,
  createBuildPlan,
  selectInstaller,
  variants,
} from "./build-windows.mjs";
import { readJson, validateRelease } from "./check-release.mjs";

test("release tags match the app version and reject a different release", () => {
  const { version } = readJson("package.json");
  assert.equal(validateRelease(`v${version}`), version);
  assert.throws(() => validateRelease("v999.0.0"), /Release tag must be/);
});

test("standard and offline builds use different runtime policies and isolated outputs", () => {
  const standard = createBuildPlan("standard", "0.1.0");
  const offline = createBuildPlan("offline", "0.1.0");
  for (const [variant, spec] of Object.entries(variants)) {
    assert.equal(
      readJson(spec.config).bundle.windows.webviewInstallMode.type,
      spec.webviewMode,
    );
    assert.equal(
      createBuildPlan(variant, "0.1.0").target,
      "x86_64-pc-windows-msvc",
    );
  }
  assert.notEqual(standard.targetDir, offline.targetDir);
  assert.notEqual(standard.filename, offline.filename);
  assert.deepEqual(standard.args.slice(-2), ["--", "--locked"]);
  assert.deepEqual(offline.args.slice(-2), ["--", "--locked"]);
  assert.throws(() => createBuildPlan("typo", "0.1.0"), /Unknown installer/);
});

test("variants inherit the same application identity and version", () => {
  const base = readJson("src-tauri/tauri.conf.json");
  assert.equal(base.identifier, "com.milio.workbench");
  for (const { config } of Object.values(variants)) {
    const override = readJson(config);
    assert.equal(override.identifier, undefined);
    assert.equal(override.version, undefined);
    assert.equal(override.productName, undefined);
  }
});

test("collect the current installer with a distinguishing filename and valid checksum", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "milio-build-"));
  try {
    const plan = createBuildPlan("offline", "0.1.0", root);
    mkdirSync(plan.bundleDir, { recursive: true });
    const content = Buffer.from("installer fixture");
    writeFileSync(
      path.join(plan.bundleDir, "Milio Workbench_0.1.0_x64-setup.exe"),
      content,
    );
    writeFileSync(
      path.join(plan.bundleDir, "Milio Workbench_0.0.1_x64-setup.exe"),
      "stale installer",
    );
    const output = collectInstaller(plan, "0.1.0");
    assert.deepEqual(readFileSync(output), content);
    const expectedHash = createHash("sha256").update(content).digest("hex");
    assert.equal(
      readFileSync(`${output}.sha256`, "utf8"),
      `${expectedHash}  ${plan.filename}\n`,
    );
    assert.throws(() => selectInstaller(plan.bundleDir, "0.2.0"), /found 0/);
    writeFileSync(
      path.join(plan.bundleDir, "Other_0.1.0_x64-setup.exe"),
      content,
    );
    assert.throws(() => selectInstaller(plan.bundleDir, "0.1.0"), /found 2/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
