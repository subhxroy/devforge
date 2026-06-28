# DevForge

A native-quality, offline-first desktop developer control center. 12 integrated tools in one frameless Electron window.

![Git Visualizer](https://img.shields.io/badge/module-git-blue) ![Database Browser](https://img.shields.io/badge/module-database-green) ![API Client](https://img.shields.io/badge/module-api-orange) ![Docker Manager](https://img.shields.io/badge/module-docker-cyan) ![12 total](https://img.shields.io/badge/modules-12-purple)

---

## Modules

| Module | Description |
|--------|-------------|
| **Git Visualizer** | SVG commit graph, branch explorer, diff viewer, status, stashes |
| **Project Analyzer** | File/language stats, dependency tree, TODO/FIXME scanner |
| **Database Browser** | SQLite / PostgreSQL / MySQL — connect, browse schema, run queries |
| **API Client** | HTTP requests with auth (Bearer, Basic, API Key), headers, body editors, response timings |
| **File Comparison** | Unified diff for files & directories with tree view |
| **Log Analyzer** | Parse & filter log files by level (ERROR/WARN/INFO/DEBUG), regex search |
| **Docker Manager** | List & manage containers, images, volumes; start/stop/restart |
| **SSH / SFTP** | Terminal sessions with password or key auth, command execution |
| **Terminal Snippets** | Save & organize shell commands by tag; copy to clipboard |
| **JSON · XML · YAML** | Bidirectional conversion & validation with indent control |
| **Performance Profiler** | Real-time CPU (per-core), memory, network gauges with sparklines |
| **Environment Variables** | Open/edit `.env` files; toggle entries, generate UUID/hex/base64 |

Plus a **Settings** panel for theme, fonts, keyboard shortcuts, recents, and auto-update.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Electron 35.x, frameless window |
| Build Tooling | electron-vite 5, Vite 7, TypeScript 5.7 |
| Frontend | React 18, Tailwind CSS 3.4, Framer Motion 12 |
| Icons | Lucide React |
| IPC | tRPC 11 (typed, protocol-agnostic) |
| State | Zustand 5 (one store per module) |
| Editor | Monaco Editor (via `@monaco-editor/react`) |
| Terminal | xterm.js with addons |
| Charts | Recharts |
| Database | SQLite, PostgreSQL, MySQL drivers |
| Git | simple-git |
| SSH | ssh2 |
| Serialization | js-yaml, fast-xml-parser, prettier |
| Packaging | electron-builder 26 |
| Auto-Update | electron-updater |

---

## Requirements

- Node.js 18+
- npm 9+
- Git (for Git module)
- Docker (optional, for Docker module)

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/devforge/devforge.git
cd devforge

# Install dependencies
npm install

# Start development
npm run dev

# Type-check
npm run typecheck

# Build for production
npm run build
```

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev mode with hot reload |
| `npm run build` | Build production bundles |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run pack` | Build + package into unpacked directory |
| `npm run dist` | Build + package platform installer |
| `npm run dist:win` | Build Windows NSIS installer |
| `npm run dist:mac` | Build macOS DMG + ZIP (x64 + arm64) |
| `npm run dist:linux` | Build Linux AppImage + deb |
| `npm run icons` | Generate platform icons from SVG |

---

## Architecture

```
devforge/
├── shared/
│   └── types.ts              # Zod schemas & TypeScript types
├── src/
│   ├── main/
│   │   ├── index.ts           # Electron main process entry
│   │   ├── updater.ts         # Auto-update lifecycle
│   │   └── ipc/
│   │       ├── index.ts       # IPC handler registration
│   │       ├── router.ts      # tRPC router (34 procedures)
│   │       ├── git.ts         # Git operations
│   │       ├── project.ts     # Project analysis
│   │       ├── db.ts          # Database connections
│   │       ├── api.ts         # HTTP requests
│   │       ├── diff.ts        # File diff
│   │       ├── log.ts         # Log parsing
│   │       ├── docker.ts      # Docker management
│   │       ├── ssh.ts         # SSH sessions
│   │       ├── snippets.ts    # Snippet storage
│   │       ├── format.ts      # JSON/YAML/XML processing
│   │       ├── perf.ts        # System monitoring
│   │       └── env.ts         # .env file handling
│   ├── preload/
│   │   └── index.ts           # contextBridge (tRPC, window, recents, update)
│   ├── renderer/
│   │   ├── index.html         # HTML entry
│   │   └── main.tsx           # React entry
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TitleBar.tsx        # Frameless title bar with traffic lights
│   │   │   ├── Sidebar.tsx         # Collapsible module navigation
│   │   │   ├── CommandPalette.tsx  # ⌘K palette (cmdk)
│   │   │   ├── Toast.tsx           # Notification stack
│   │   │   └── ErrorBoundary.tsx   # Per-module error boundary
│   │   └── ui/
│   │       ├── Tabs.tsx            # Animated tab bar
│   │       └── Spinner.tsx         # SVG spinner
│   ├── modules/
│   │   ├── git/index.tsx
│   │   ├── project/index.tsx
│   │   ├── database/index.tsx
│   │   ├── api-client/index.tsx
│   │   ├── file-diff/index.tsx
│   │   ├── log-analyzer/index.tsx
│   │   ├── docker/index.tsx
│   │   ├── ssh/index.tsx
│   │   ├── snippets/index.tsx
│   │   ├── formatter/index.tsx
│   │   ├── profiler/index.tsx
│   │   ├── env-manager/index.tsx
│   │   └── settings/index.tsx
│   ├── store/
│   │   ├── app.ts                 # Global state
│   │   ├── git.ts, project.ts, ... # Per-module stores
│   ├── lib/
│   │   ├── trpc.ts                # tRPC error helpers
│   │   └── useGlobalShortcuts.ts  # ⌘K, ⌘,, ⌘1-9, ⌘B, ⌘⇧T
│   ├── App.tsx                    # Root component
│   └── style.css                  # Tailwind + global styles
├── resources/
│   ├── icon.svg                   # SVG source
│   ├── icon.png                   # 512px PNG
│   └── icon.ico                   # 256px ICO
├── scripts/
│   └── generate-icons.mjs         # Icon generation script
├── electron-vite.config.ts
├── electron-builder.yml
├── tsconfig.json
├── tailwind.config.ts
└── package.json
```

### IPC Architecture

All communication between renderer and main process goes through tRPC via `contextBridge`:

```
Renderer (React/Zustand)
    ↓ window.devforge.trpc.query / .mutate
Preload (contextBridge)
    ↓ ipcRenderer.invoke
Main Process (tRPC router)
    ↓ Module handler
    ↓ Response
```

34 tRPC procedures across 12 modules, plus direct IPC channels for window controls (`window:minimize`, etc.) and auto-updater events (`update:check`, `update:download-progress`, etc.).

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` | Command palette |
| `⌘,` | Open Settings |
| `⌘1` – `⌘9` | Switch to module |
| `⌘B` | Toggle sidebar |
| `⌘⇧T` | Cycle theme |
| `⌘R` | Reload (dev only) |
| `F12` | DevTools (dev only) |

---

## Design

- **Background**: `#0A0A0A` (near-black)
- **Typography**: Inter (UI), JetBrains Mono (code)
- **Icons**: Lucide React
- **Animation**: Framer Motion springs (`stiffness: 400/260`, `damping: 30/28`)
- **Spacing**: 4px increments
- **Theme**: Dark / Light / System

No gradients, no glassmorphism, no purple — every visual decision is functional.

---

## Packaging

```bash
# Windows (NSIS installer)
npm run dist:win

# macOS (DMG + ZIP, x64 + arm64)
npm run dist:mac

# Linux (AppImage + deb)
npm run dist:linux
```

Output goes to `dist/`. See `electron-builder.yml` for full configuration.

### Auto-Update

Built-in update mechanism using `electron-updater`:
- Checks for updates 10s after launch
- Manual check in Settings → Updates
- Download progress bar
- Install & restart on completion

Configure the release server URL in `electron-builder.yml` → `publish.url`.

---

## Icons

The SVG source is at `resources/icon.svg`. Generate platform icons:

```bash
npm run icons
```

Requires `sharp` (installed as devDependency). Produces `icon.png` (512px) and `icon-256.png`.

---

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

Keep pull requests focused on a single concern. Run `npm run typecheck` before submitting.

---

## License

MIT © DevForge
