# Milio Workbench

**English** | [Simplified Chinese](README.zh-CN.md)

**Milio Workbench** is a personal research desktop workspace for Windows 10 and Windows 11 (x64). Built with Tauri 2, React, TypeScript, and Vite.

The project currently provides the application foundation, navigation, and basic interactions. Module-specific features will be defined and implemented in later iterations. No sample research data is included.

## Project status

The current version is `0.1.0`, the initial application scaffold.

| Area | Status |
| --- | --- |
| Project identity, directory structure, and Tauri desktop foundation | Complete |
| Navigation, empty pages, and basic interactions for all 11 modules | Complete |
| Interactive HTML preview in the browser | Complete |
| Standard and offline Windows installer scripts | Configured; Windows build verification pending |
| Release builds, checksums, and installer uploads | Configured; first GitHub Actions run pending |
| Module-specific features | To be discussed and implemented individually |
| Windows 10 / 11 testing on actual devices | Pending user verification |

## Installation

Once published, installers will be available on [GitHub Releases](https://github.com/Astro24002/Milio/releases):

- **Standard installer**: the filename includes `standard`. Reuses the installed WebView2 Runtime; downloads and installs it if missing.
- **Offline installer**: the filename includes `offline`. Bundles the WebView2 offline installer for computers without an internet connection during installation.

Choose either installer. After installation, open **Milio Workbench** from the desktop or Start menu. Users do not need to open a browser or run development commands.

## Current features

- 11 modules: Overview, Project Board, Research Board, Submission Management, Health Management, Wellbeing, Managing Up, Daily Reflection, Achievements, Data Management (Data Dashboard), and Settings.
- Overview shortcuts, sidebar navigation, sidebar collapse, empty states, and page titles.
- `Ctrl+K` quick navigation with Chinese and English search, arrow-key selection, Enter to navigate, and Esc to close.
- Hash-based routing with browser back, forward, and refresh support.
- Browser-based HTML interaction previews during this phase. Windows installation, startup, and runtime compatibility will be verified by the user on actual devices.

## Browser development

Requires Node.js 22 LTS and npm:

```bash
npm ci
npm run dev
```

Open the address printed in the terminal, normally `http://localhost:1420`. This mode does not require Rust, WebView2, or Windows build tools.

```bash
npm run build          # TypeScript checks and frontend build
npm test               # Build script tests
npm run check:release  # Version consistency checks
```

## Windows desktop development

Install the following on the development machine:

1. Node.js 22 LTS.
2. Rust stable with the default MSVC toolchain.
3. Visual Studio Build Tools with the **Desktop development with C++** workload and the Windows SDK.
4. Microsoft Edge WebView2 Runtime.

```powershell
npm ci
npm run desktop:dev
```

End users do not need Rust, Node.js, or Visual Studio. These are development and build dependencies only.

## Windows installers

Run either of the two build commands on Windows:

```powershell
npm run build:win:standard
npm run build:win:offline
```

| Variant | WebView2 installation policy | Output directory |
| --- | --- | --- |
| Standard (`standard`) | Reuse the installed runtime; download and install it if missing | `dist-installers/standard/` |
| Offline (`offline`) | Bundle the offline runtime installer and install it if missing | `dist-installers/offline/` |

Example output filenames:

```text
Milio-Workbench_0.1.0_windows-x64_standard-setup.exe
Milio-Workbench_0.1.0_windows-x64_offline-setup.exe
```

Each installer also has a SHA-256 checksum file. Both variants use the same application identifier, name, and version; only dependency installation differs. Install either variant. Switching installer types still installs or updates the same application.

Preview the build configuration on any operating system without compiling:

```bash
npm run build:win:standard -- --dry-run
npm run build:win:offline -- --dry-run
```

Actual installer sizes will be measured from CI artifacts. Code signing is not currently configured.

## GitHub Actions releases

Workflow: `.github/workflows/release-windows.yml`.

1. Commit and push the project and workflow to GitHub. The workflow must exist on the default branch.
2. Update the versions in `package.json` and `src-tauri/Cargo.toml`, and synchronize `package-lock.json`. Tauri reads the application version directly from `package.json`.
3. After changing the version or Rust dependencies, run `cargo generate-lockfile --manifest-path src-tauri/Cargo.toml` and commit `src-tauri/Cargo.lock`. Run `npm run check:release`, `npm test`, and `npm run build` before releasing.
4. Commit the changes and create a matching `v<version>` tag, such as `v0.1.0`, pointing to that commit.
5. Publish the corresponding release on GitHub Releases.

The `release: published` event triggers builds for both stable releases and prereleases:

- Build the standard and offline installers in parallel on Windows runners.
- Verify that the release tag exactly matches the project version.
- Build with `npm ci` and the Cargo lockfile, with separate compilation caches for each variant.
- Once both builds succeed, collect and verify checksums, then attach both `.exe` installers and `SHA256SUMS.txt` to the release.
- Preserve build outputs as Actions artifacts for 14 days, so they can be recovered if uploading fails.
- Use the built-in `GITHUB_TOKEN`; no personal access token is required. Only the upload job has `contents: write` permission.

To rebuild an existing release, select **Windows installers → Run workflow** in the Actions tab and enter its tag. A rerun replaces release assets with the same filenames and does not create a new release.

If releases are later published by another workflow, note that events generated using the default `GITHUB_TOKEN` generally do not trigger another workflow. Use a reusable build workflow or appropriate release credentials in that case.

## Project structure

```text
src/                         Interactive HTML interface and module definitions
src-tauri/                   Tauri/Rust application, permissions, and installer configuration
scripts/build-windows-*.mjs   Standard/offline build entry points and shared build logic
.github/workflows/           Automated Windows release builds and uploads
assets/milio.svg             Editable application icon source
```

## Verification scope

Frontend builds, build script tests, and configuration checks can run in the current development environment. Windows installer compilation runs on GitHub's Windows runners. Installation, upgrades, first launch, and offline WebView2 installation on Windows 10 / 11 require verification on actual devices.
