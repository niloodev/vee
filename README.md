<p align="center">
  <img src="./docs/assets/vee-banner.png" alt="Vee: personal library & journal for media and games" width="100%">
</p>

<h4 align="center">A local-first desktop app to track and journal your media & games library, Playnite-inspired and wrapped in a retro CRT aesthetic. Built with <a href="https://tauri.app/" target="_blank">Tauri</a> and <a href="https://nextjs.org/" target="_blank">Next</a>.</h4>

<p align="center">
  <a href="#about">About</a> •
  <a href="#setup">Setup</a> •
  <a href="#production">Production</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#tools">Tools</a> •
  <a href="#author">Author</a>
</p>

## About

- A personal library and journal for two domains that share one space: **Media** (series, films, podcasts, video series) with progress tracking, and **Games**, a launcher-style collection that opens your games, from Steam, from RecompLauncher or from any program on your computer.
- **Local first**: no login, no server, no telemetry. Vee goes online to search images, only when you ask, and to test a cover key you add; to look for a new version on GitHub, when it opens and once a day, which you can turn off; and, only if you connect them, to read your Stremio account, with its addons, and your Steam games, or to get the images of your RecompLauncher games. Nothing is ever written to those accounts. An image search sends only the title; the version check sends nothing of yours. The Google search opens in your browser. It lives on your machine in a frameless, draggable desktop window.
- **Windows shortcuts** for your games, with the icon you chose in Vee: on the desktop, in the Start menu and on the taskbar. Vee rests next to the clock when you close the window, which you can turn off.
- Per-domain states: Media flows through Watching / Backlog / Completed / Dropped / Archived; Games are Installed / Not installed / Archived.
- Retro **terminal / CRT** aesthetic: blueprint grid, a phosphor glow that follows your cursor, pixel display type, and an animated boot splash on the first launch. After that Vee opens straight into the library.
- **Per-domain theming**: the accent swaps phosphor green (Media) and azure (Games) through a single `data-domain` switch, and both colors can be changed in Settings.
- Structured following the Atomic Design methodology over a strict, one-way layered architecture.

| Library | Item | Games |
|---|---|---|
| ![Media library](./docs/assets/library.webp) | ![Item page with progress](./docs/assets/item.webp) | ![Game library](./docs/assets/games.webp) |

Sample library, on 1.6.0. Covers from [TVmaze](https://www.tvmaze.com) (CC BY-SA) and Steam.

## Install

1. Download `Vee_<version>_x64-setup.exe` from [Releases](https://github.com/niloodev/vee/releases). Windows 10 or 11, 64-bit.
2. Run it. The installer has no code signing certificate, so Windows SmartScreen shows a warning: choose **More info**, then **Run anyway**. To be sure of the file, compare its SHA-256 with the one in the release (`Get-FileHash <file>` in PowerShell).
3. From 1.4.0 on, Vee tells you when there is a new version and, if you agree, downloads, installs and reopens by itself. To update an older one, install the new version over it. Your library stays in `%APPDATA%\com.vee.app`, also after uninstalling, unless you choose to delete it.

Cover search is optional. It works without a key, with Steam, Cinemeta and TVmaze; for more results, add your own free keys from [TMDB](https://www.themoviedb.org/settings/api) and [SteamGridDB](https://www.steamgriddb.com/profile/preferences/api), in Settings > Integrations: Vee opens the right page, shows the steps and tests the key.

This product uses the TMDB API but is not endorsed or certified by TMDB. Series images from [TVmaze](https://www.tvmaze.com), under CC BY-SA.

## MCP server

Turn it on in Settings > MCP and copy the configuration into your MCP client. It runs only while Vee is open, only on this machine (`http://127.0.0.1:2215/mcp`), and needs your key. Clients can search, add and update items and log progress; they cannot delete anything or change how games are launched.

## Setup

- Follow the usual flow of a Tauri + Next.js project.
- Node 26 (see [`.nvmrc`](./.nvmrc)), plus the [Rust toolchain](https://www.rust-lang.org/tools/install) (Tauri's prerequisites). On Windows you also need WebView2 (preinstalled on Windows 11).
- Run (`npm install`) to install the packages.
- Use (`npm run dev`) to launch the desktop app in development (Tauri and Next.js together). It keeps its own database, so it never touches the library of an installed Vee.
- Prefer the browser? (`npm run dev:next`) runs just the Next.js frontend on port 3000 (no database, so it stops at the account error screen).
- Run (`npm run check`) before every commit: lint, format, types, tests and build.

## Production

Build the Windows installer:

```bash
npm run tauri build
```

It is written to `src-tauri/target/release/bundle/nsis/`.

## Architecture

Full guide in [`docs/ARCH.md`](./docs/ARCH.md) (docs for contributors and agents are in Portuguese).

- **Entry** (`src/app`): a thin route layer (App Router, static export). A `(shell)` route group provides the window chrome to every screen.
- **Features** (`src/modules/*`): vertical slices, `shell` (title bar, boot screen, navigation), `library` (library and item screens), `media`, `games`, `account`, `mcp` (local server tools), `integrations` (reads connected services: Stremio, Steam and RecompLauncher), `backups` (the daily copy to a folder and restoring) and `updates` (new versions from GitHub).
- **Core** (`src/core`): domain layer (Zod schemas, SQLite models, controllers) and the styles that connect the app to the frog-ui design system (`core/assets`: domain colors, theme, animations).
- **Shared** (`src/shared`): cross-feature primitives such as the `PlayMark` brand mark and the `ImagePicker`.
- Components follow **Atomic Design** (atoms → molecules → organisms → pages) with co-located `.hook` / `.types` files, nested `subcomponents/`, and barrel exports, so dependencies flow one way (entry → features → core). ESLint enforces the layers.

## Tools

This application uses the following open-source packages:

##### Core ones.

- [Tauri](https://tauri.app/) (Desktop shell and native runtime)
- [Next](https://nextjs.org/) (Framework, App Router with static export)
- [React](https://react.dev/) (UI library)
- [TypeScript](https://www.typescriptlang.org/) (Strongly typed programming language that builds on JavaScript)

##### Stylization.

- [frog-ui](https://frog-ui.niloo.dev/) (Retro terminal design system: components, tokens and fonts)
- [Tailwind CSS](https://tailwindcss.com/) (Utility-first CSS framework, mapped to the frog-ui tokens)

##### Data and state.

- [SQLite](https://www.sqlite.org/) through the [Tauri SQL plugin](https://v2.tauri.app/plugin/sql/) (Local persistence)
- [Zod](https://zod.dev/) (Schemas, validation and inferred types)
- [Zustand](https://zustand.docs.pmnd.rs/) (State management)

##### Code formatter, and other environment development tools.

- [ESLint](https://eslint.org/) (Javascript [linter](https://sourcelevel.io/blog/what-is-a-linter-and-why-your-team-should-use-it))
- [Prettier](https://prettier.io/) (Code formatter)
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) (Unit and component tests)

## Author

**made by niloodev | Ezequiel Nilo**

Distributed under the **MIT** license. See [`LICENSE`](./LICENSE) for more details.

**ANY TIPS OR FEEDBACK IS HIGHLY APPRECIATED! 🐸**

---
