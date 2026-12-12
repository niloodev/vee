# Vee · Design System

**Vee** is a personal library + journal for two domains that share one harmonic space: **Media** (series, films, podcasts, video series) and **Games**. It is modeled loosely on the "library/launcher" idea of Playnite: for media it is rebuilt around *progress tracking*; for games it is a Playnite-style collection (cover + icon + launcher) with just **Installed / Archived** states.

You pick a domain from the sidebar switcher (**Media ↔ Games**), add an item, and keep its state current. For **media**: bump episode counts, log runtime, rate it, move it through Watching → Completed, drop or archive it, and jot free-form **notes** (editable inline, no edit dialog needed). For **games**: track playtime, upload a cover and launcher icon, store the launcher link (installed only), rate it, and Install ↔ Archive. Each domain owns a signature accent (**green for Media**, **blue/azure for Games**), so the two halves stay distinct yet clearly one app.

> Status: this design system was authored from a written brief (no existing codebase or Figma). All visual decisions below are original to this system. See **Caveats** at the end.

---

## The vibe

Minimalist, **dark**, and unmistakably *dev + retro + gaming*: fun but professional. The UI reads like a friendly terminal: a phosphor-green accent on a cool near-black canvas, pixel display type for headings, and monospace everywhere else. Faint blueprint grids and optional CRT scanlines add texture without getting loud.

---

## Sources

- **Brief:** written product description ("Vee Project") · a Playnite-inspired tracker for series / films / podcasts / video series with progress, ratings, and an archive.
- **Reference (conceptual only):** Playnite (library/launcher model). No assets or code were taken from it.
- **Codebase / Figma:** none provided.

---

## CONTENT FUNDAMENTALS

How Vee talks. The product has a playful command-line personality, but it never sacrifices clarity.

- **Voice:** second person and imperative · "Track everything you watch", "Log next episode", "Add title". The app addresses *you*; the user is "the operator" in system chrome.
- **Casing:** Sentence case for body and buttons. **UPPERCASE** is reserved for tiny pixel labels, badges, and section eyebrows (`WATCHING`, `BACKLOG`, `PROGRESS TRACKER`), always with wide letter-spacing.
- **Terminal flourishes:** hero/confirm actions are bracketed like commands: `[ ENTER ]`, `[ SAVE ]`. A trailing underscore `_` evokes a cursor (`VEE_`, `awaiting credentials_`). System/boot copy uses a `>` prompt and dot-leader status lines (`> mounting library …… ok`). Use these sparingly (one or two per screen) so they stay charming, not gimmicky.
- **Numbers are first-class.** Progress is shown literally: `07 / 24 eps · 9h 12m`. Counts, percentages, and runtimes are part of the voice, but only real, useful numbers. No vanity stats.
- **Tone:** confident, concise, a little wry. "Nothing here yet. Add your first title to start tracking." Never corporate, never cutesy.
- **Emoji:** **not used.** Iconography and the occasional unicode glyph (`▸ ★ ☆ ▼ ◧ ◉`) carry that load instead.
- **Examples of good copy:**
  - Empty state → `NO TITLES` / `NO GAMES`: "Nothing here yet. Add your first title to start tracking."
  - Button → "Log next episode", "Mark watched", "Archive" (media) · "Launch game", "Install game", "Add game" (games)
  - Meta → "Dropped @ 1h", "S3 · E7", "Ep 132 / 148" (media) · "47h played", "Native · PC", "Emulated · SNES", "Installed" (games)

---

## VISUAL FOUNDATIONS

**Color.** Two domain accents on a cool, slightly blue near-black ramp (`#0C0E12` canvas → `#14171D` cards → `#232833` wells): **phosphor green `#4EE98A`** is the brand + Media accent, **phosphor blue `#4D8BFF`** is the Games accent. The Games accent is applied as a **theme swap**, not per-component styling: setting `data-domain="games"` on a subtree remaps the five green tokens (`--vee-green*`) to their blue equivalents, so *everything* green (the logo, primary buttons, focus rings, glows, selection, the title-bar light) turns blue at once. Foreground is a cool off-white `#E8ECF1` stepping down through muted/dim/faint greys. Secondary accents are used *sparingly and semantically*: amber `#F5C451` (ratings, backlog), cyan `#5CC8E8` (completed, links/info), magenta `#E16BD0` (podcasts), red `#FF6B6B` (dropped, danger). Media types each own a color (Series=green, Film=cyan, Podcast=magenta, Video series=amber); game types tint their label (Native=blue, Emulated=amber). **Status colors:** media states are Watching/Completed/Backlog/Dropped/Archived; games use only **Installed** (green) and **Archived** (muted). Avoid introducing new hues; derive from these with `color-mix()` if needed.

**Type.** Three "screen" faces with strong synergy: **VT323** (CRT-terminal display: headings, the `VEE_` logo, big numbers), **JetBrains Mono** (the workhorse: *all* body, UI, and meta text), and **Silkscreen** (tiny uppercase 8-bit labels, badges, system chrome). All three read like things on a monitor: terminal + retro gaming in one family. VT323 is a tall/condensed single-weight CRT font, so display sizes run large (`--fs-display: 64px`) and set with near-1.0 line-height; uppercase labels set wide (`0.14em`). Body line-height is generous at 1.55.

**Spacing.** 4px base grid (`--space-1…9`). Comfortable but not airy: content padding ~32px, card gutters 14-18px. Layout uses a fixed 248px sidebar + fluid content; max content width ~1320px.

**Backgrounds.** Flat near-black by default. Texture comes from a **faint blueprint grid** (`.vee-grid-bg`, 32px, ~2% white lines) and an optional **CRT scanline** overlay (`.vee-scanlines`) used on focal moments like the login window. No photographic backgrounds, no busy gradients. The only gradients are subtle: poster placeholders (radial, tinted by media type) and a 1-direction protection gradient at the bottom of posters for legibility.

**Borders & corners.** Hairline 1px borders in `--vee-line` (`#2A3039`), stepping to `--vee-line-strong` for emphasis. **Corners stay sharp/low** to reinforce the pixel feel: 3px (sm) and 5px (md) dominate; 8px (lg) for large panels; full pills only for status dots and progress tracks.

**Cards.** Surface `#14171D`, 1px border, `radius-md`, no shadow at rest. On hover they lift `translateY(-3px)`, brighten the border, and take `shadow-md`. Poster cards are 2:3, with a status badge top-left and a type chip top-right over a protection gradient.

**Shadows & glow.** Shadows are deep, soft, and colorless (`shadow-sm/md/lg`). The one colored effect is the **phosphor glow** (`--glow-green`), reserved for focus rings, the active primary button, and the login logo. Never decorative.

**Hover / press / focus.**
- *Hover:* lighten the surface one step (`surface-1 → surface-2`) and/or brighten text to `--text-strong`; primary buttons go to `green-bright` with a soft glow.
- *Press:* `translateY(1px)`, a tactile 1px "key press". No color shift needed.
- *Focus:* green focus ring · `--focus-ring` (offset ring) for buttons, a 3px green glow on input borders. Always visible, never removed.

**Motion.** Quick and mechanical. `--dur-fast: 110ms` for hovers/presses, `--dur-med: 200ms` for toggles, `--dur-slow: 320ms` for progress fills. Easing is `--ease-out` (snappy). No bounce, no float, no infinite decorative loops. Progress bars animate their width; switches slide their knob.

**Transparency & blur.** Used only for chrome: sticky top bars sit on `color-mix(bg, transparent)` with an 8px backdrop blur; type chips over posters use a translucent dark plate with a small blur. Content surfaces are fully opaque.

**Imagery vibe.** Cool and low-key. Where covers are absent, Vee generates an initials poster tinted by media-type color over the dark surface, never a stock photo.

---

## ICONOGRAPHY

- **System:** [Lucide](https://lucide.dev) (MIT). Outline style, 24×24 viewBox, **2px stroke**, round caps/joins, drawn in `currentColor`. This matches the clean, technical, terminal feel.
- **Implementation:** a single `<Icon name=…>` wrapper (`ui_kits/vee-app/Icons.jsx`) holds copied Lucide path data: `search, plus, grid, list, sliders, play, tv, film, mic, layers, archive, clock, star, chart, pencil, terminal, chevR, chevL, check, x, logout, bookmark, zap, github, key, shield, fingerprint, settings, mail, gamepad, link, hardDrive, folder, cpu, monitor, trophy, note, …`. Add new icons by pasting their Lucide path data into the `PATHS` map (do not hand-draw new shapes).
- **Type glyphs:** media types also use compact unicode glyphs in tight spots: Series `◧`, Film `▶`, Podcast `◉`, Video series `⊞`. Games use the Lucide `gamepad` glyph as their type chip.
- **Unicode as icons:** a few terminal glyphs are intentional brand texture: `▸` input caret, `★ ☆` ratings, `▼` select caret, `_` cursor, `>` prompt.
- **Emoji:** never.
- **No raster icons.** Everything is stroked SVG via the `Icon` component.

---

## VISUAL ASSETS

The brand mark is a **frog-shaped play button** (a fusion of play + frog + retro/gamer + Vee), paired with the `VEE_` wordmark (Silkscreen).
- `components/brand/PlayMark.jsx`: the mark as a theme-driven React component (`<PlayMark size animated glow />`): a rounded arcade-button body (gamer/retro) with a **play triangle carved from the negative space** and **two frog eyes** on top, in phosphor green. `animated` adds an idle blink + gentle hop + glow pulse (respects `prefers-reduced-motion`). It's pixel-art on a grid so it stays crisp at any size and always matches the palette. Because it's green, place it on a **dark** tile/surface. The play triangle is negative space, so the tile shows through it.
- `assets/vee-play.svg`: a standalone 256×256 single-frame SVG of the same mark, for use as a favicon, app icon, or anywhere you need a static file.

There is no photography in this system; poster art is generated as initials tinted by media-type color. If you want a full horizontal logo lockup as a single exported file, that's a good next step.

---

## INDEX

Root
- `styles.css`: global entry point (consumers link this). `@import` lines only.
- `tokens/`: `fonts.css`, `colors.css`, `typography.css`, `spacing.css`, `effects.css`, `base.css`.
- `readme.md`: this file.
- `SKILL.md`: Agent-Skill manifest.

Foundations (Design System tab cards) · `guidelines/`
- Colors: neutral ramp, foreground, brand green, secondary accents (incl. blue/games), item-state status (media + games).
- Type: display, body, pixel labels, type scale.
- Spacing: spacing scale, radii, elevation & glow, retro textures.

Components · `components/` (namespace `VeeDesignSystem_330a50`)
- `brand/`: **PlayMark** (the animated frog-play logo).
- `core/`: **Button**, **IconButton**, **Badge** (media + game states), **Tag**.
- `forms/`: **Input** (terminal field), **Select**, **Switch**, **Textarea**.
- `feedback/`: **Dialog** (terminal-window modal).
- `media/`: **MediaCard** (media poster card), **GameCard** (game library card: cover + launcher icon chip + game type + genres + installed cue), **ProgressBar**, **Rating**, **StatBlock**.

### Domain model (how tracking works)
Every item carries a `domain: "media" | "game"` and a free-form `notes` field (editable inline on the detail screen).

**Media**: generic `value` / `total` / `unit` plus episode-position fields:
- **Films** track watched **minutes**: `value` = minutes watched, `total` = runtime (min), `unit: "min"`.
- **Episodic** (Series / Podcast / Video series) track episodes *and* position within the current episode: `value` = episodes watched, `total` = total episodes (`0` = ongoing), `epMinute` = minutes into the current episode, `epDuration` = episode length. Finishing an episode rolls over to the next. States: Watching / Backlog / Completed / Dropped / Archived.

**Games**: Playnite-style fields: `cover`, `icon` (launcher icon), `launcher` (URI/path, **installed only**; cleared on archive), `gameType` (**Native** = a normal executable · **Emulated** = a ROM run through an emulator), `platform`, `developer`, `publisher`, `year`, `genres` (free-form tags), `lastPlayed`, `installDir`, `rating`, `description`. States: **Installed** / **Archived** only. Archived games keep everything *except* the launcher link.

The **MediaCard** / **GameCard** show the grid; the **detail screen** exposes per-domain controls (media: episode/minute steppers; games: editable genre tags, launcher link, metadata, install/archive). Add/edit happens in a **Dialog** form that switches on domain (`ui_kits/vee-app/ContentModal.jsx`).

UI kit · `ui_kits/vee-app/`
- `index.html`: interactive click-through for the **local desktop app** (no login, Vee runs on the user's machine). On launch it plays a **CRT boot splash** (`BootScreen`), then on first run only a **first-run setup wizard** (`WelcomeModal`) before revealing the app: a draggable Windows title bar (`*.sh` path + traffic lights + boot-log + min/max/close) over a blueprint-grid canvas with an ambient glow, **dual-domain Library (Media + Games) → Detail/edit → Settings**. Switching to Games re-tints the whole shell blue via the `data-domain="games"` theme swap.
- **Boot & onboarding:** `BootScreen.jsx` (animated power-on splash: typed boot log green→blue, phosphor progress bar, honors reduced-motion; shown every launch) and `WelcomeModal.jsx` (3-step first-run wizard: operator profile + avatar, then game/ROM folders & default emulator; gated on a `vee.onboarded` localStorage flag and replayable from Settings).
- **Shell & screens:** `TitleBar.jsx` (draggable window chrome), `Sidebar.jsx` (domain switcher + local profile), `LibraryScreen.jsx`, `DetailScreen.jsx`, `ContentModal.jsx`, `CoverSearch.jsx`, `SettingsModal.jsx` (local profile / game paths / data export).
- **Field controls & data:** `TagInput.jsx` (chip-based `#`-prefixed tag editor with suggestions, used for game genres on the add/edit form and detail screen), `Icons.jsx` (the Lucide `Icon` wrapper), `data.js`.

Templates · `templates/`
- `app-shell/AppShell.dc.html`: a copy-to-start **Design Component** ("Vee App Shell"): the dark terminal app frame (sidebar nav, sticky top bar, stat row and a live MediaCard grid) wired to the design system via the sibling `ds-base.js` (loads `styles.css` + the compiled bundle). The starting point consumers fork for a new Vee-styled app.

Generated automatically (do not edit): `_ds_bundle.js`, `_ds_manifest.json`, `_adherence.oxlintrc.json`.
