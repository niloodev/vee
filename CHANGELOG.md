# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [1.7.0] - 2026-12-29

### Added

- Windows shortcuts for your games, in the menu and on the page of a game that has a launcher: on the desktop, in the Start menu and on the taskbar, with the name and the icon the game has in Vee. The shortcut opens the game through Vee, without showing the window, and changes when you change the game. The open game keeps the icon you chose on the taskbar, even when Steam or another launcher opens it.
- Vee stays open next to the clock when you close the window, resting until you need it. Click the icon to come back, or right-click it to quit. To have the window quit Vee as before, turn it off in Settings > Profile.
- Restore a backup from Settings > Data: from this computer, from the backup folder or from a file. Vee checks it, shows how many titles and games it has, and only then replaces the library. What you had becomes a backup, so you can go back. The keys of this computer stay; a connected account may ask you to connect again, and a game that comes from the folder or from a file may ask before it opens. It is also there when Vee cannot load your account.
- Backup in a folder, off until you choose one: once a day while it is open, Vee puts a copy of the library there, and "Back up now" does it at any time. In a folder of OneDrive, Google Drive or Dropbox, the copy goes to the cloud with it. The copies of the last 10 days with a backup stay there, one a day for each computer, without your keys.
- "I already use Vee: restore a backup", in the welcome setup, brings your library to a new computer.

### Changed

- Ratings go by half stars: in the editor, on the page and in the menu of a title or game, in the filter and in MCP. The ones you gave stay the same. A file exported with a half star can only be imported by this version or a newer one.
- Give a rating from the menu of a title or game, without opening it.
- The rating of a game shows its number on the card, and so does the list.
- The button with the actions of a title or game is next to its title on the cards, and at the top of the featured ones.
- The menus fit in the window instead of scrolling, and "Sort by" is now a menu of its own.
- "Adjust the picture" is in the menu of the image fields too.
- The list of titles to bring in from a service shows all of them at once, without pages.
- The buttons of the window say what they do on hover, and restoring it has an icon of its own.

### Fixed

- "Adjust" works on a picture you had already saved. In the installed app it said the picture could not be cut again.

## [1.6.0] - 2026-12-27

### Added

- RecompLauncher, in Settings > Integrations: with one click and no login, Vee brings in the games you installed or played there, with their covers, the hours and the last time you played, and keeps them up to date. "Launch" opens the game through RecompLauncher, and "Open in RecompLauncher" shows its page. Vee only reads: the library and the catalog of RecompLauncher on this computer, never the file with the access to your account, and it downloads the images from the site of RecompLauncher.

### Changed

- The card of a connected service is shorter: "Disconnect" is next to the other actions.
- A game that is not installed says the whole reason it cannot be played, and one that comes from a connected service no longer asks you to change its status yourself.
- The search finds games by platform, and the list shows it.
- The page of a game shows the command that opens it, with its arguments.
- MCP: games have no `type` and `add_game` no longer takes `gameType`. The search also looks at the platform.
- With the keyboard, the focus stays visible after you connect, bring titles in or disconnect a service.

### Removed

- The split of games into Native and Emulated, with its tabs, its filter and the default emulator in Settings. A game that ran on an emulator keeps working: the emulator is now its launcher, and the ROM is in its arguments. A new game from an older export asks before it opens, and if it relied on the emulator or the arguments of Settings, set them again: the file does not have them. A file exported from this version on can only be imported by this version or a newer one.

## [1.5.0] - 2026-12-27

### Added

- Integrations, in Settings: connect your Stremio account by confirming it in the browser, with no password or key typed in Vee. Choose which titles come in, with their progress, and from there Vee keeps them up to date by itself. What you put or change in Vee stays: covers, icons and words are only filled in where there are none. Nothing is ever written to your accounts.
- Steam too: with one click and no login, Vee brings in the games installed on this computer with the hours played and the last time you played, and keeps them up to date. Log in on the page of Steam to bring the games that are not installed as well. Vee never sees your password.
- A "Not installed" status for games, with a tab of its own. Installing or removing a game on Steam moves it.
- The time played, on the page of a game.
- The name, synopsis, genres and images of what comes from Stremio follow the addons of your account, so they show up in the language you use there.
- A button on the title bar updates everything at once, and a notice tells when the access was lost or when the data is more than a day old.
- "Open in Stremio" and "Open in Steam" in the menu and on the page of a title that came from there.
- A last step in the welcome setup to connect your accounts. It is optional, and the same is always in Settings.
- A guide for the optional keys (TMDB, SteamGridDB and Steam): it opens the right page, shows the steps and tests the key as you paste it. A key that works is saved right away.
- Covers and wide covers of films and series without a key, from Cinemeta.

### Changed

- The cover keys moved from the Covers tab to the Integrations tab.

## [1.4.0] - 2026-12-24

### Added

- A menu on right click, long press, the menu key or Shift+F10: on titles in the grid, the list and the featured cards, on the item page and its cover, on the library itself, on the side bar, on the title bar and on image fields. Titles also have it behind a visible button.
- From the menu of a title: finish an episode, mark a film as watched, change the status, launch a game, archive, or delete. In the library, a notice says what changed, with an Undo when the title leaves the screen.
- Updates from GitHub: when it opens, and once a day, Vee looks for a new version, tells you, and shows what is new. Nothing is downloaded before you agree; then it installs and opens again by itself. Every installer is checked against the signature of Vee.
- An About tab in Settings, with the version, a check on demand and the switch for the check on open. The menus of the profile and of the side bar can check too.

### Changed

- The browser menu, with Reload and Print, no longer shows up, except on text fields and selected text, for copy, paste and spelling.
- Vee opens straight into the library. The start up screen plays on the first use only, and otherwise shows up just when the data takes long to load.

## [1.3.0] - 2026-12-14

### Added

- A wide cover for each title, cut on its own, shown in the featured cards (they fall back to the cover). It can be searched on Steam, SteamGridDB and TMDB.

### Changed

- The add and edit dialog puts the cover beside the wide cover, with the icon and color of a game, or the year and rating of a title, under it.
- The way back to the default color sits inside the color field, and dark game colors no longer warn: they only tint the border and glow of a card, while its type label keeps its own color.
- A rating goes back to none with Delete or Backspace, or by picking the current star again; the Clear rating button is gone, and an editable rating writes its value, or "No rating", beside the stars.
- The title bar centers its path, and the window buttons reach its edge, with close turning red on hover.
- The boot lines appear one by one without the box changing height.
- frog-ui 0.4.0.
- Section titles get some room before the cards below them.
- The title bar no longer shows window dots.

## [1.2.0] - 2026-12-14

### Changed

- The title bar, the boot screen and the welcome come from frog-ui: window dots and a status dot in the title bar, which screen readers no longer read, a bigger logo and no glow orb on the boot screen.
- frog-ui now comes from npm, so a fresh clone builds with `npm ci` alone.
- A rating also goes back to none by picking the current star again.
- Featured titles show their cover again under a veil that keeps the text readable, open from the whole card, and only games that launch from Vee keep a Launch button.
- In the list, a press anywhere on a row opens the title, long titles are cut with an ellipsis, and the color of a game is a dot before its name.
- The poster of a title page glows, in the color of the game when it has one.
- A series with no total shows a still "ongoing" bar.
- Game colors now also tint the type label of their cards.
- Ready colors are read aloud by name, and genre suggestions sit under the genre field.
- The game icon and the avatar use a compact cropper, with search in its bar, and a saved or pasted image can be cropped again.
- The toolbar, filters and content line up at every window width.
- Library cards, the list, filters, pages, dashboard numbers, featured titles and the title page come from frog-ui: genres and type are picked from fields, the list is a table.
- The side panel, the profile menu, the logo, the grid background, the scanlines, empty lists and loading errors come from frog-ui; Settings open from the profile menu.
- Dialogs and confirmations come from frog-ui: native dialogs named by what they do, the focus goes back where it was, and the close button reads "Close dialog".
- Settings switch sections with tabs, and saved or failed changes show as notices at the top.
- Pick, paste, crop, change and remove images in one field, in the editor and in your profile. On a title page, Change cover opens the same field in a dialog.
- The welcome shows its steps by name, icon-only buttons show a tip, and Browse sits inside the path field.
- Buttons, fields, switches, ratings, progress bars and the Media and Games switch come from frog-ui: keys that sink when pressed, wells to type in, and the same look everywhere.
- Searches have a button to clear them.
- The MCP address, key and client configuration copy with their own buttons, and the configuration shows as code.
- The year of a title has buttons to step it up and down.
- A rating goes back to none with a Clear rating button beside the stars; the minimum rating filter has Any rating.
- Genre suggestions add with one press, and genres longer than the library keeps are refused with a message.
- Color fields take a typed code and, where Windows allows, a color picked from the screen.
- API keys in Settings, Covers can be shown to check what was pasted.
- The progress of a series with no total yet shows as ongoing, instead of 0%.
- Type tabs (Series, Film, Native...) no longer show or count archived titles, so their numbers add up to the Library. Archived titles stay in Archived, where the type filter still works.
- Add and Save in the title editor are always on: without a title, the field says what is missing.
- While searching or filtering, the library counts results.
- Genres that differ only in case ("Sci-fi" and "Sci-Fi") show once in the filters, and either one finds both.
- Long titles get smaller on the title screen, so the progress stays in sight.
- Settings offers Close instead of Cancel when nothing changed, as after saving.
- Settings and the other dialogs take the color of the domain you are in, and the Media and Games switch is easier to read.
- New look from the frog-ui design system: JetBrains Mono, VT323 and Silkscreen, bundled with the app instead of Geist. Some small text got brighter to be easier to read.
- A custom media or games color that is not a full #rrggbb color is ignored, and the default color is used.

## [1.1.0] - 2026-12-12

### Added

- Interface in Brazilian Portuguese. It follows the language of Windows, and can be changed in the first-run setup and in Settings, Profile.
- The installer also speaks Brazilian Portuguese.
- Crop covers, icons and your avatar: drag, zoom or use the keyboard. Saved images can be cropped again.
- A color for each game, shown as a subtle border.
- Choose an installed game from a list, with your Steam games and the shortcuts of the Start menu and the desktop.
- Browse accepts shortcuts and brings their arguments. Vee shows the command and asks before running it for the first time.
- The icon of the program, and the cover Steam already has, are filled in when you choose a game. What you picked yourself is never replaced.
- Search covers without a key: games in the Steam store and series in TVmaze.
- When one of the image services fails, the results of the others still show.
- Search icons in SteamGridDB, with your key.
- Search on Google opens your browser. Paste the image you copied, for any kind of item.

### Fixed

- Progress uses the singular when one episode, video or minute is left.

## [1.0.0] - 2026-12-12

### Added

- Animated boot screen, first-run setup and custom title bar.
- Media and Games libraries with stats, featured titles and cards.
- Account settings: profile, accent color per domain.
- Library tabs, search, filters (genre, type, rating and year), sorting, list view and pagination, with a count per tab and a new Dropped tab.
- Item page with cover, status, rating, genres and notes; add, edit, archive, restore and delete.
- Cover and icon upload. Images are reduced before they are stored.
- Clear library, in Settings, and optional sample titles on first run.
- Progress controls by episode and by minutes, with a watch history behind "Hours this month".
- Import shows what will be added, updated and left out before changing anything.
- Library export and import as JSON, with the watch history.
- Automatic backups before importing, clearing or updating the database. The last 3 are kept.
- Launch native games, Steam links and ROMs. The emulator and its arguments can be set per game, with a default in Settings.
- Vee shows the program and asks before running an imported launcher for the first time.
- Cover search for films and series (TMDB) and games (SteamGridDB), with your own free keys.
- Local MCP server, off by default: clients on this machine can search, add and update items and log progress with your key.
- Your avatar shows in the sidebar, and Settings asks before discarding changes.
- Opening Vee again focuses the window that is already open.

### Changed

- The whole interface is in English (decision #7).
- Secondary text is brighter and meets the WCAG AA contrast.
- New app icon.
- Featured rows show up to 12 items, the most recent first.
- Motion is reduced when the system asks for it, and the keyboard focus is always visible.
- The text over a custom accent color adapts to stay readable.

### Fixed

- Replaying the welcome setup starts from your current profile, can be canceled, and no longer erases avatar, colors and MCP key.
- If the account cannot be loaded, Vee shows an error with a retry instead of the welcome setup, which could overwrite your profile.
- Errors in Settings look like errors and stay visible.
- "Hours this month" is calculated from what you watched, not a fixed number.
- Importing the same file twice no longer duplicates items, and broken items are reported instead of counted as imported.
- An empty library stays empty instead of getting the sample titles back.
- If the library cannot be loaded, Vee says so instead of showing it empty.
- Dialogs keep the keyboard focus inside and give it back when closed.

### Security

- A content security policy blocks external scripts, images and connections.
- Next.js and Zod updated to versions without known vulnerabilities.
- Exported files no longer carry the MCP key.
