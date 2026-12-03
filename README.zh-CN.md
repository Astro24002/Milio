# 明烛 科研工作台 · Milio Workbench

[English](README.md) | **简体中文**

面向 Windows 10 / Windows 11（x64）的个人科研桌面应用。采用 Tauri 2 + React + TypeScript + Vite，当前阶段仅搭建工程、功能区框架和基础交互。各功能区的业务内容留待后续讨论，不包含演示业务数据。

## 项目状态

当前版本为 `0.1.0`，处于工程初始化和框架开发阶段。

| 内容 | 当前状态 |
| --- | --- |
| 项目命名、目录结构、Tauri 桌面工程 | 已完成 |
| 11 个功能区导航、空白页面和基础交互 | 已完成 |
| 浏览器 HTML 交互预览 | 已完成 |
| Windows 标准版、离线完整版构建脚本 | 已配置，待 Windows 构建验证 |
| Release 自动构建、校验和、安装包上传 | 已配置，待首次 GitHub Actions 运行验证 |
| 各功能区业务内容 | 待逐项讨论、填充 |
| Windows 10 / 11 实机验证 | 待用户验证 |

## 安装与使用

安装包发布后，可在 [GitHub Releases](https://github.com/Astro24002/Milio/releases) 下载对应版本：

- **标准版**：文件名含 `standard`。优先复用电脑已有的 WebView2；如果缺失，安装过程会联网补装。
- **离线完整版**：文件名含 `offline`。附带 WebView2 离线安装程序，适合安装时无法联网的电脑。

两种安装包任选其一即可。安装后从桌面或开始菜单打开 **Milio Workbench**；无需启动浏览器或运行开发命令。

## 当前功能

- 11 个功能区：总览、项目看板、科研看板、投稿管理、健康管理、心灵关怀、向上管理、每日复盘、成就殿堂、数据管理（数据看板）、系统设置。
- 总览入口、侧栏导航、侧栏折叠、空状态和页面标题。
- `Ctrl+K` 快速导航，支持中英文搜索、方向键、Enter 跳转、Esc 关闭。
- 页面使用 hash 路由，支持浏览器前进、后退与刷新。
- 本阶段先使用浏览器进行 HTML 交互预览，Windows 安装、启动和运行环境兼容性由用户实机验证。

## 浏览器开发

需要 Node.js 22 LTS 和 npm：

```bash
npm ci
npm run dev
```

打开终端显示的地址，默认 `http://localhost:1420`。此模式不需要 Rust、WebView2 或 Windows 编译工具。

```bash
npm run build          # TypeScript 检查 + 前端构建
npm test               # 构建脚本测试
npm run check:release  # 版本一致性检查
```

## Windows 桌面开发

开发机需安装：

1. Node.js 22 LTS。
2. Rust stable，使用默认的 MSVC 工具链。
3. Visual Studio Build Tools，勾选「使用 C++ 的桌面开发」，包含 Windows SDK。
4. Microsoft Edge WebView2 Runtime。

```powershell
npm ci
npm run desktop:dev
```

运行时无需安装 Rust、Node.js 或 Visual Studio；这些仅是开发、编译依赖。

## 两种 Windows 安装包

两个独立的构建入口在 Windows 上运行：

```powershell
npm run build:win:standard
npm run build:win:offline
```

| 版本 | WebView2 策略 | 输出目录 |
| --- | --- | --- |
| 标准版 `standard` | 复用已安装的 WebView2；缺失时联网下载安装 | `dist-installers/standard/` |
| 离线完整版 `offline` | 内嵌 WebView2 离线安装程序；缺失时直接安装 | `dist-installers/offline/` |

输出文件示例：

```text
Milio-Workbench_0.1.0_windows-x64_standard-setup.exe
Milio-Workbench_0.1.0_windows-x64_offline-setup.exe
```

各文件同时生成 SHA-256 校验文件。两个包使用相同的应用标识、应用名和版本，只是安装依赖的方式不同；安装任一版本即可，切换安装包类型仍属于同一应用。

可以在任意系统预览构建参数而不执行编译：

```bash
npm run build:win:standard -- --dry-run
npm run build:win:offline -- --dry-run
```

实际 Windows 安装包大小以 CI 产物为准。当前未配置代码签名证书。

## GitHub Actions 发布

工作流：`.github/workflows/release-windows.yml`。

1. 确保工程和工作流已经提交到 GitHub，工作流存在于默认分支。
2. 更新 `package.json` 和 `src-tauri/Cargo.toml` 中的版本；`package-lock.json` 也需同步更新。Tauri 直接从 `package.json` 读取应用版本。
3. 版本或 Rust 依赖变化后，运行 `cargo generate-lockfile --manifest-path src-tauri/Cargo.toml` 并提交 `src-tauri/Cargo.lock`。运行 `npm run check:release`、`npm test`、`npm run build` 完成发布前检查。
4. 提交代码，为此提交创建对应的 `v版本号` 标签，例如 `v0.1.0`。
5. 在 GitHub Releases 发布该标签对应的版本。

`release: published` 会自动触发正式版和预发布版构建：

- 在 Windows runner 上并行构建标准版和离线完整版。
- 检查 Release 标签与项目版本完全一致，防止错误版本被发布。
- 使用 `npm ci` 和 Cargo 锁文件构建，分别缓存两类编译目录。
- 两个包均成功后，汇总并验证校验和，再上传两个 `.exe` 和 `SHA256SUMS.txt` 到这次 Release。
- 构建产物还会保留为 Actions artifacts（14 天），上传失败时可取回。
- 使用内置 `GITHUB_TOKEN`，无需另建个人访问令牌。仅上传任务拥有 `contents: write` 权限。

支持在 Actions 页面选择 **Windows installers → Run workflow**，输入一个已存在的 Release 标签重建。重跑会覆盖该 Release 中同名的产物，不会创建新版本。

如果以后用另一个工作流发布 Release，需要注意：使用默认 `GITHUB_TOKEN` 触发的事件通常不会启动另一个工作流，届时应改成复用构建工作流或使用合适的发布凭据。

## 项目结构

```text
src/                         HTML 交互界面与功能区配置
src-tauri/                   Tauri/Rust 工程、权限与安装包配置
scripts/build-windows-*.mjs   标准版、离线版独立构建入口及共用逻辑
.github/workflows/            Windows Release 自动构建和上传
assets/milio.svg              可编辑的应用图标源文件
```

## 验证边界

前端构建、脚本测试和配置检查可以在当前开发环境完成。真实 Windows 安装包的编译由 GitHub Windows runner 执行；Win10/Win11 安装、升级、首次启动、离线环境下安装 WebView2 等行为需要实机验证。
