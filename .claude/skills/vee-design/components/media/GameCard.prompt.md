The GAMES-domain counterpart to MediaCard: a poster card for one game. Composes Badge and Rating. Same 2:3 poster silhouette as MediaCard so games and media sit together in one harmonious grid, set apart by the violet game accent.

```jsx
<GameCard
  title="Hollow Knight" gameType="Native" status="installed"
  platform="PC" year={2017} genres={['Metroidvania', 'Action']} rating={5} hasLauncher />

<GameCard title="Chrono Trigger" gameType="Emulated" status="installed" platform="SNES" year={1995} genres={['JRPG']} rating={5} hasLauncher />
```

Vee tracks games with only two states: `installed` and `archived`. If no `cover` is given it renders a generated initials poster tinted violet. The small chip at the bottom-left is the launcher `icon` (Playnite-style); `hasLauncher` adds a green "Ready" cue on installed games. `gameType` tints the type label and tells you how the game runs locally: `Native` (a normal executable, violet) or `Emulated` (a ROM run through an emulator, amber). Lay these out in the same responsive grid (`minmax(180px,1fr)`) used for MediaCard.
