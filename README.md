<div align="center">
  <img src="src-tauri/icons/128x128@2x.png" width="80" />
  <h1>MoleVault</h1>
  <p><em>A beautiful GUI for <a href="https://github.com/tw93/mole">Mole</a> — deep clean and optimize your Mac.</em></p>
  <p><a href="#features">Features</a> · <a href="#installation">Installation</a> · <a href="#development">Development</a> · <a href="#credits">Credits</a></p>
</div>

<p align="center">
  <a href="https://github.com/JingZhaoQi/MoleVault/releases"><img src="https://img.shields.io/github/v/release/JingZhaoQi/MoleVault?style=flat-square" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
  <a href="https://github.com/tw93/mole"><img src="https://img.shields.io/badge/powered%20by-Mole-orange?style=flat-square" alt="Powered by Mole"></a>
</p>

---

**MoleVault** wraps the powerful [Mole](https://github.com/tw93/mole) CLI into a native macOS desktop app built with **Tauri v2 + React 19**. It provides everything Mole offers — deep cleaning, smart uninstall, disk analysis, system optimization, and more — through a polished graphical interface with real-time system monitoring.

> **Note**: MoleVault is a GUI frontend. The core cleaning/optimization engine comes from [tw93/mole](https://github.com/tw93/mole). Full credit to [@tw93](https://github.com/tw93) for the incredible CLI tool.

## Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Real-time CPU, GPU, memory, disk, battery, network, and thermal monitoring |
| **Deep Clean** | Scan and remove caches, logs, browser leftovers — reclaim gigabytes |
| **Smart Uninstaller** | Remove apps along with preferences, caches, and hidden remnants |
| **System Optimization** | DNS flush, Spotlight rebuild, memory optimization, login items review |
| **Disk Analyzer** | Visual breakdown of disk usage with interactive exploration |
| **Artifacts Purge** | Clean up `node_modules`, `target/`, `.build/` and other dev build folders |
| **Installer Cleanup** | Find and remove `.dmg`, `.pkg`, `.iso` installer files |
| **Process Manager** | Monitor all running processes, sort by CPU/memory, kill with one click |
| **Bilingual UI** | English and Chinese with one-click switching |
| **Dark / Light Mode** | Follows system preference, or toggle manually |

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Framer Motion
- **Backend**: Tauri v2 (Rust) + Go sidecars (system data collection)
- **Core Engine**: [Mole](https://github.com/tw93/mole) shell scripts
- **State Management**: Zustand
- **Target**: macOS 12+ (WKWebView)

## Installation

### Download

Download the latest `.dmg` from the [Releases](https://github.com/JingZhaoQi/MoleVault/releases) page.

### Prerequisites

MoleVault requires [Mole](https://github.com/tw93/mole) to be installed on your system:

```bash
brew install mole
```

### Build from Source

```bash
git clone https://github.com/JingZhaoQi/MoleVault.git
cd MoleVault
npm install
npm run tauri build
```

The built `.app` will be in `src-tauri/target/release/bundle/macos/`.

## Development

```bash
npm install
npm run tauri dev
```

Requires:
- Node.js 18+
- Rust 1.75+
- Go 1.21+ (for building sidecars)

## Credits

- **[Mole](https://github.com/tw93/mole)** by [@tw93](https://github.com/tw93) — the core CLI engine that powers all cleaning, optimization, and system analysis. MoleVault is purely a GUI layer on top of Mole's excellent foundation.
- Built with [Tauri](https://tauri.app/), [React](https://react.dev/), and [Tailwind CSS](https://tailwindcss.com/).

## License

[MIT](LICENSE) — same as the upstream Mole project.

---

<div align="center">

**[中文说明](#中文说明)**

</div>

---

## 中文说明

**MoleVault** 是 [Mole](https://github.com/tw93/mole) CLI 工具的图形界面版本，使用 Tauri v2 + React 19 构建的原生 macOS 桌面应用。

> **说明**：MoleVault 仅是 GUI 前端，核心清理/优化引擎来自 [tw93/mole](https://github.com/tw93/mole)。感谢 [@tw93](https://github.com/tw93) 开发了如此优秀的 CLI 工具。

### 功能

- **仪表盘** — 实时监控 CPU、GPU、内存、磁盘、电池、网络、温度
- **深度清理** — 扫描并清除缓存、日志、浏览器残留，释放数 GB 空间
- **智能卸载** — 彻底删除应用及其偏好设置、缓存、隐藏残留文件
- **系统优化** — DNS 刷新、Spotlight 重建、内存优化、启动项管理
- **磁盘分析** — 可视化展示磁盘使用情况
- **开发清理** — 清理 `node_modules`、`target/`、`.build/` 等构建产物
- **安装包清理** — 查找并删除 `.dmg`、`.pkg`、`.iso` 安装文件
- **进程管理** — 监控所有运行中的进程，按 CPU/内存排序，一键终止
- **双语界面** — 中英文一键切换
- **暗色/亮色模式** — 跟随系统，或手动切换

### 安装

从 [Releases](https://github.com/JingZhaoQi/MoleVault/releases) 页面下载最新 `.dmg` 文件。

需要先安装 [Mole](https://github.com/tw93/mole)：

```bash
brew install mole
```

### 从源码构建

```bash
git clone https://github.com/JingZhaoQi/MoleVault.git
cd MoleVault
npm install
npm run tauri build
```
