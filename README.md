# ◈ GitFlow — Modern Desktop Git Client

> **Linear / Vercel-style UI for Git.** A modern, fast, and beautiful desktop Git client built as a high-performance alternative to SourceTree.

---

## 📑 Table of Contents
1. [Tech Stack](#-tech-stack)
2. [Prerequisites](#-prerequisites)
3. [How to Run (Development)](#-how-to-run-development)
   - [Option A: Desktop App (Electron)](#option-a-desktop-app-electron)
   - [Option B: Web Browser Mode](#option-b-web-browser-mode)
4. [How to Build](#-how-to-build)
5. [How to Generate & Take Executable File (.exe)](#-how-to-generate--take-executable-file-exe)
   - [1. Unpacked Executable Folder (Instant .exe)](#1-unpacked-executable-folder-instant-exe)
   - [2. Installer & Portable Single .exe](#2-installer--portable-single-exe)
   - [Where to Find the Output .exe](#where-to-find-the-output-exe)
6. [Project Architecture & Structure](#-project-architecture--structure)
7. [Key Keyboard Shortcuts](#-key-keyboard-shortcuts)

---

## ⚡ Tech Stack

- **Desktop Shell**: [Electron](https://www.electronjs.org/) (v34)
- **Frontend Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler & Dev Server**: [Vite 6](https://vitejs.dev/) + [esbuild](https://esbuild.github.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (Custom Dark Linear/Vercel Theme)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Git Engine**: Native Git CLI (`git.exe`) executed via secure child processes (`execFile`)
- **Packager**: [electron-builder](https://www.electron.build/)

---

## 📋 Prerequisites

Before running or building GitFlow, ensure you have:
1. **Node.js**: `v20` or newer (v22 / v24 recommended).
   Check with:
   ```bash
   node -v
   ```
2. **Git**: Installed and available in your PATH (`git --version`).

---

## 🚀 How to Run (Development)

### Option A: Desktop App (Electron)
Runs Vite in dev mode with Hot Module Replacement (HMR) and automatically launches the Electron desktop window:

```bash
npm run dev
```

> **What happens behind the scenes:**
> 1. Compiles `src/main/index.ts` to `dist/main/index.cjs`.
> 2. Compiles `src/preload/index.ts` to `dist/preload/index.cjs`.
> 3. Starts the Vite local server on `http://localhost:5180`.
> 4. Launches the Electron desktop app with live reload.

---

### Option B: Web Browser Mode
If you want to quickly test the UI directly in Google Chrome, Edge, or Firefox without Electron:

```bash
npm run dev:web
```

Then open your browser and navigate to:
```
http://localhost:5180
```
*(In web mode, GitFlow provides mock repository data so you can test all views, commit graph, diff viewer, and staging interactions immediately).*

---

## 📦 How to Build

To compile and bundle all components (Main process, Preload script, and React Frontend) into production-ready output:

```bash
npm run build
```

### What this command builds:
- `dist/main/index.cjs`: Compiled Node.js backend & Git engine (bundled via `esbuild`).
- `dist/preload/index.cjs`: Secure IPC context bridge.
- `dist/renderer/`: Minified production HTML, JavaScript, and Tailwind CSS (bundled via `vite`).

---

## 🎯 How to Generate & Take Executable File (`.exe`)

You can package GitFlow into a standalone Windows executable (`.exe`) that runs without requiring Node.js or terminal commands.

### 1. Unpacked Executable Folder (Instant `.exe`)
Creates a runnable folder with `GitFlow.exe` ready to test immediately:

```bash
npm run package
```

**Where to take the file:**
- Navigate to: `c:\Projects\gitflow\release\GitFlow-win32-x64\`
- Double-click **`GitFlow.exe`** to launch the standalone desktop application!
- You can zip or copy this entire `GitFlow-win32-x64` folder to any Windows PC and launch it directly without installing Node.js, npm, or any dependencies.

| Output Location | Description | How to Use |
| :--- | :--- | :--- |
| `release/GitFlow-win32-x64/GitFlow.exe` | Standalone Windows Executable | Direct double-click to launch GitFlow |
| `release/GitFlow-win32-x64/` | Complete Distribution Folder | Portable folder ready to zip and distribute to users |

---

## 🏛 Project Architecture & Structure

```
gitflow/
├── dist/                      # Compiled production bundles
├── release/                   # Packaged Windows .exe installers and binaries
├── scripts/
│   └── dev.mjs                # Electron dev launcher (boots Vite + esbuild + Electron)
├── src/
│   ├── main/                  # Electron Main Process (Node.js runtime)
│   │   ├── git/
│   │   │   ├── GitRunner.ts          # Safe CLI process runner (execFile)
│   │   │   ├── StatusParser.ts       # NUL-delimited porcelain status parser
│   │   │   ├── CommitParser.ts       # Commit log & topological graph lane algorithm
│   │   │   ├── BranchParser.ts       # Local & remote branch tracking
│   │   │   ├── DiffParser.ts         # Unified diff hunk parser
│   │   │   ├── ActionService.ts      # Staging, commit, push, pull, fetch actions
│   │   │   └── RepositoryService.ts  # Native folder picker, recents, external launchers
│   │   └── index.ts           # Main electron entry point & IPC handlers
│   │
│   ├── preload/
│   │   └── index.ts           # Typed contextBridge exposing window.gitAPI
│   │
│   ├── renderer/src/          # React Frontend (Linear/Vercel Aesthetic)
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── TitleBar.tsx      # Frameless header, repo switcher, sync tools
│   │   │   │   ├── Sidebar.tsx       # Branch tree, remotes, working changes link
│   │   │   │   └── AppLayout.tsx     # Three-panel responsive layout
│   │   │   ├── CommandPalette.tsx    # Ctrl+K spotlight command palette
│   │   │   ├── GitConsoleDrawer.tsx  # Bottom Git CLI command execution log
│   │   │   └── NewBranchModal.tsx    # Create branch modal
│   │   ├── features/
│   │   │   ├── graph/CommitGraph.tsx # SVG topological commit history graph
│   │   │   ├── changes/WorkingChangesView.tsx # Staged/unstaged files & commit composer
│   │   │   ├── commits/CommitInspector.tsx    # Commit metadata & changed files
│   │   │   └── diff/DiffViewer.tsx   # Split and unified side-by-side diff viewer
│   │   ├── stores/useGitStore.ts     # Global Zustand state management
│   │   └── lib/gitClient.ts          # Safe bridge with browser fallback
│   │
│   └── shared/
│       └── types.ts           # Shared TypeScript models & window.gitAPI contracts
│
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

---

## ⌨️ Key Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` (or `Cmd + K`) | Open Command Palette |
| `Ctrl + Enter` | Commit staged changes in Working Changes view |
| `Esc` | Close Command Palette or modal |

---

## 💡 Troubleshooting

- **Port already in use:** Vite defaults to port `5180`. If another process uses this port, edit `vite.config.ts` and `scripts/dev.mjs` to specify any free port.
- **Git credentials / SSH:** GitFlow uses your system's native `git.exe`, so your existing SSH keys, GPG signing, and Windows Credential Manager work automatically.
