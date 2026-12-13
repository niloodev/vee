---
name: vee-design
description: Historical design prototype of Vee, kept only as reference (decision #62). Do not use it to build or restyle a screen or component, and do not copy its tokens or fonts. The source of the interface is the frog-ui design system (docs/DESIGN.md and the HANDBOOK.md of the package). Load it only when someone asks how a screen looked in the original prototype.
user-invocable: true
---

Read the `readme.md` file within this skill, and explore the other available files (`styles.css` + `tokens/` for the visual foundations, `components/` for the React primitives, `ui_kits/vee-app/` for full-screen recreations).

**In this repository the production code wins.** The tokens in use are in `src/core/assets/styles` and `docs/DESIGN.md` maps each prototype screen to its component. Reuse `src/shared/components` before porting a `.jsx`: the prototype uses inline styles and other token names, so translate them to the Tailwind utilities. **Fonts differ too:** the app has only Geist Mono and VT323, and `font-pixel` there means VT323 (see `docs/DESIGN.md`). To see the prototype, serve this folder over HTTP and open `ui_kits/vee-app/index.html`.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

Key facts to anchor on:
- **Vibe:** minimalist, dark, dev + retro + gaming; the UI reads like a friendly terminal running locally (no login: Vee lives on the user's machine, framed by a draggable Windows title bar). Phosphor-green `#4EE98A` accent on cool near-black.
- **Two domains, two accents:** Media = phosphor green; Games = phosphor blue `#4D8BFF`. The Games accent is a **theme swap**: set `data-domain="games"` on a subtree and the green tokens remap to blue, turning the whole UI (logo, buttons, glows, focus) blue at once. Games are typed **Native** (a normal executable) or **Emulated** (a ROM via an emulator).
- **Type:** VT323 (CRT-terminal display), JetBrains Mono (all body/UI), Silkscreen (tiny uppercase 8-bit labels). Loaded via Google Fonts in `tokens/fonts.css`.
- **Mark:** a frog-shaped play button: rounded arcade body + a play triangle in the negative space + two frog eyes, phosphor green, optionally animated (blink/hop/glow). `components/brand/PlayMark.jsx`, also `assets/vee-play.svg`. Pair with the `VEE_` wordmark on a dark tile.
- **Voice:** second person, sentence case, occasional bracketed commands (`[ ENTER ]`) and a cursor underscore (`VEE_`). No emoji.
- **Icons:** Lucide (outline, 2px stroke) via the `Icon` wrapper in `ui_kits/vee-app/Icons.jsx`.
- **Components:** mount from `window.VeeDesignSystem_330a50` after loading `_ds_bundle.js`, or read the `.jsx` sources directly.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
