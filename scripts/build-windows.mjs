import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { projectRoot, readJson, validateRelease } from "./check-release.mjs";

export const variants = Object.freeze({
  standard: {
    config: "src-tauri/tauri.standard.conf.json",
    webviewMode: "downloadBootstrapper",
  },
  offline: {
    config: "src-tauri/tauri.offline.conf.json",
    webviewMode: "offlineInstaller",
  },
});

export function createBuildPlan(variant, version, root = projectRoot) {
  if (!Object.hasOwn(variants, variant))
    throw new Error(`Unknown installer variant: ${variant}`);
  const target = "x86_64-pc-windows-msvc";
  const targetDir = path.join(root, "src-tauri", "target", variant);
  const filename = `Milio-Workbench_${version}_windows-x64_${variant}-setup.exe`;
  return {
    variant,
    target,
    config: variants[variant].config,
    webviewMode: variants[variant].webviewMode,
    targetDir,
    filename,
    bundleDir: path.join(targetDir, target, "release", "bundle", "nsis"),
    outputDir: path.join(root, "dist-installers", variant),
    args: [
      "build",
      "--ci",
      "--target",
      target,
      "--bundles",
      "nsis",
      "--config",
      variants[variant].config,
      "--",
      "--locked",
    ],
  };
}

export function selectInstaller(bundleDir, version) {
  const candidates = readdirSync(bundleDir).filter(
    (name) => name.endsWith("-setup.exe") && name.includes(`_${version}_`),
  );
  if (candidates.length !== 1)
    throw new Error(
      `Expected one NSIS installer for ${version}, found ${candidates.length} in ${bundleDir}.`,
    );
  return path.join(bundleDir, candidates[0]);
}

export function collectInstaller(plan, version) {
  const source = selectInstaller(plan.bundleDir, version);
  mkdirSync(plan.outputDir, { recursive: true });
  const destination = path.join(plan.outputDir, plan.filename);
  copyFileSync(source, destination);
  const checksum = createHash("sha256")
    .update(readFileSync(destination))
    .digest("hex");
  writeFileSync(`${destination}.sha256`, `${checksum}  ${plan.filename}\n`);
  return destination;
}

export function buildWindows(variant) {
  const version = validateRelease();
  const plan = createBuildPlan(variant, version);
  const config = readJson(plan.config);
  if (config.bundle?.windows?.webviewInstallMode?.type !== plan.webviewMode) {
    throw new Error(`Incorrect WebView2 installation mode for ${variant}.`);
  }
  if (process.argv.includes("--dry-run")) {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }
  if (process.platform !== "win32")
    throw new Error(
      "Build Windows installers on Windows 10/11 or with the Windows GitHub Actions workflow. Use --dry-run to inspect the plan on other platforms.",
    );
  const cli = path.join(
    projectRoot,
    "node_modules",
    "@tauri-apps",
    "cli",
    "tauri.js",
  );
  execFileSync(process.execPath, [cli, ...plan.args], {
    cwd: projectRoot,
    stdio: "inherit",
    env: { ...process.env, CARGO_TARGET_DIR: plan.targetDir },
  });
  console.log(`Installer ready: ${collectInstaller(plan, version)}`);
}
