/* Sample library data for the Vee app UI kit.
   Vee is a LOCAL desktop app (runs on the user's own machine: no accounts,
   no login). It tracks two domains that share one harmonic space:

   • MEDIA  (domain:"media"): Series / Film / Podcast / Video series.
       Episodic: value = episodes watched, total = total episodes (0 = ongoing),
                 epMinute = minutes into the CURRENT episode, epDuration = ep length.
       Film:     value = minutes watched, total = total runtime (min).
       `notes` = free-form observação, editable inline on the detail screen.

   • GAMES  (domain:"game"): only two states: "installed" / "archived".
       gameType = how the game runs locally: "Native" (a normal executable) or
                  "Emulated" (a ROM run through an emulator). This drives the
                  type accent + filter. Other Playnite-style fields: cover, icon,
                  launcher (URI / path: installed only), platform, developer,
                  publisher, genres, year, lastPlayed,
                  installDir, rating, description.            */
window.VEE_DATA = {
  /* Local operator profile: stored on this machine, edited in Settings. */
  profile: {
    username: "operator",
    displayName: "Op Erator",
    avatar: "",                       // data-URL once the user uploads one
    defaultGameDir: "D:\\Games",      // where new native games install
    defaultRomDir: "D:\\ROMs",        // where ROMs live for emulated titles
    defaultEmulator: "RetroArch",     // emulator launched for ROMs
    mcpEnabled: false,                 // local MCP server toggle
    mcpKey: "",                        // generated on first enable
  },
  items: [
    /* ── MEDIA ── */
    { id: 1, domain: "media", title: "The Expanse", type: "Series", status: "watching", value: 7, total: 24, unit: "eps", epMinute: 18, epDuration: 58, rating: 5, year: 2015, subtitle: "S3 · E7", genres: ["Sci-Fi", "Drama"], synopsis: "A hardened detective and a rogue ship's crew unravel a conspiracy that threatens peace across the colonized solar system.", notes: "Read the books first: the show diverges around S4. Belter creole is worth the subtitles." },
    { id: 2, domain: "media", title: "Severance", type: "Series", status: "watching", value: 4, total: 9, unit: "eps", epMinute: 33, epDuration: 50, rating: 5, year: 2022, subtitle: "S1 · E4", genres: ["Thriller", "Sci-Fi"], synopsis: "Employees surgically divide their memories between work and personal lives, until the boundary starts to crack.", notes: "" },
    { id: 3, domain: "media", title: "Darknet Diaries", type: "Podcast", status: "watching", value: 132, total: 148, unit: "eps", epMinute: 12, epDuration: 64, rating: 4, year: 2017, subtitle: "Ep 132 / 148", genres: ["Tech", "True Crime"], synopsis: "True stories from the dark side of the internet: hackers, breaches, and the people behind them.", notes: "Ep 100 (NSA) and the Stuxnet two-parter are the best entry points." },
    { id: 4, domain: "media", title: "Blade Runner 2049", type: "Film", status: "completed", value: 164, total: 164, unit: "min", rating: 5, year: 2017, subtitle: "2h 44m", genres: ["Sci-Fi"], synopsis: "A young blade runner uncovers a long-buried secret that could plunge what's left of society into chaos.", notes: "Watch in the dark, loud. The Wallace scenes are reference material for the lighting." },
    { id: 5, domain: "media", title: "Andor", type: "Series", status: "completed", value: 12, total: 12, unit: "eps", epMinute: 0, epDuration: 48, rating: 5, year: 2022, subtitle: "Season 1", genres: ["Sci-Fi", "Drama"], synopsis: "The making of a reluctant revolutionary in the years before the rebellion takes shape.", notes: "" },
    { id: 6, domain: "media", title: "Fireship", type: "Video series", status: "watching", value: 48, total: 0, unit: "videos", epMinute: 3, epDuration: 11, rating: 4, year: 2018, subtitle: "Ongoing", genres: ["Tech", "Dev"], synopsis: "High-intensity code tutorials and tech news, one hundred seconds at a time.", notes: "" },
    { id: 7, domain: "media", title: "Dune: Part Two", type: "Film", status: "backlog", value: 0, total: 166, unit: "min", rating: 0, year: 2024, subtitle: "2h 46m", genres: ["Sci-Fi"], synopsis: "Paul Atreides unites with the Fremen to wage war against the conspirators who destroyed his family.", notes: "IMAX rip when it lands. Save for a free evening." },
    { id: 9, domain: "media", title: "Mr. Robot", type: "Series", status: "completed", value: 45, total: 45, unit: "eps", epMinute: 0, epDuration: 47, rating: 5, year: 2015, subtitle: "Complete", genres: ["Thriller", "Drama"], synopsis: "A cybersecurity engineer and vigilante hacker is recruited to take down the corporation he's paid to protect.", notes: "" },
    { id: 11, domain: "media", title: "Arcane", type: "Series", status: "watching", value: 6, total: 18, unit: "eps", epMinute: 22, epDuration: 42, rating: 5, year: 2021, subtitle: "S2 · E1", genres: ["Animation", "Action"], synopsis: "Two sisters fight on opposing sides of a war between cities of progress and the oppressed underground.", notes: "The hand-painted style is unreal: pause on the establishing shots." },
    { id: 12, domain: "media", title: "Foundation", type: "Series", status: "archived", value: 20, total: 20, unit: "eps", epMinute: 0, epDuration: 55, rating: 3, year: 2021, subtitle: "Archived", genres: ["Sci-Fi"], synopsis: "A band of exiles races to save humanity from collapse as a galactic empire begins to crumble.", notes: "Gorgeous but cold. Shelved after S1: revisit if S3 reviews are strong." },

    /* ── GAMES · Native (normal executables) ── */
    { id: 101, domain: "game", title: "Hollow Knight", status: "installed", gameType: "Native", platform: "PC", developer: "Team Cherry", publisher: "Team Cherry", year: 2017, genres: ["Metroidvania", "Action"], rating: 5, playtime: 47, lastPlayed: "2 days ago", installSize: 9, installDir: "D:\\Games\\HollowKnight", launcher: "D:\\Games\\HollowKnight\\hollow_knight.exe", description: "A 2D action-adventure through the ruined insect kingdom of Hallownest: vast, hand-drawn, and unforgiving.", notes: "" },
    { id: 102, domain: "game", title: "Hades", status: "installed", gameType: "Native", platform: "PC", developer: "Supergiant Games", publisher: "Supergiant Games", year: 2020, genres: ["Roguelike", "Action"], rating: 4, playtime: 64, lastPlayed: "yesterday", installSize: 15, installDir: "D:\\Games\\Hades", launcher: "D:\\Games\\Hades\\Hades.exe", description: "Defy the god of the dead in a rogue-like dungeon crawler from the makers of Bastion and Transistor.", notes: "" },
    { id: 103, domain: "game", title: "Disco Elysium", status: "archived", gameType: "Native", platform: "PC", developer: "ZA/UM", publisher: "ZA/UM", year: 2019, genres: ["RPG", "Mystery"], rating: 5, playtime: 28, lastPlayed: "8 months ago", installSize: 0, installDir: "", launcher: "", description: "A groundbreaking detective RPG where your skills argue inside your own head. No combat: only consequence.", notes: "" },
    { id: 104, domain: "game", title: "Celeste", status: "installed", gameType: "Native", platform: "PC", developer: "Maddy Makes Games", publisher: "Maddy Makes Games", year: 2018, genres: ["Platformer"], rating: 5, playtime: 19, lastPlayed: "last week", installSize: 2, installDir: "D:\\Games\\Celeste", launcher: "D:\\Games\\Celeste\\Celeste.exe", description: "Help Madeline survive her journey to the top of Celeste Mountain in this tight, heartfelt platformer.", notes: "" },
    { id: 105, domain: "game", title: "Elden Ring", status: "installed", gameType: "Native", platform: "PC", developer: "FromSoftware", publisher: "Bandai Namco", year: 2022, genres: ["Souls-like", "RPG"], rating: 5, playtime: 112, lastPlayed: "today", installSize: 60, installDir: "D:\\Games\\EldenRing", launcher: "D:\\Games\\EldenRing\\eldenring.exe", description: "An open-world action-RPG forged by FromSoftware and George R. R. Martin in the Lands Between.", notes: "" },
    { id: 106, domain: "game", title: "Stardew Valley", status: "archived", gameType: "Native", platform: "PC", developer: "ConcernedApe", publisher: "ConcernedApe", year: 2016, genres: ["Sim", "RPG"], rating: 4, playtime: 86, lastPlayed: "1 year ago", installSize: 0, installDir: "", launcher: "", description: "Inherit a run-down farm and build a new life in the countryside: farming, fishing, mining, and friendship.", notes: "" },
    { id: 108, domain: "game", title: "Tunic", status: "installed", gameType: "Native", platform: "PC", developer: "Andrew Shouldice", publisher: "Finji", year: 2022, genres: ["Adventure", "Puzzle"], rating: 4, playtime: 11, lastPlayed: "3 days ago", installSize: 4, installDir: "D:\\Games\\Tunic", launcher: "D:\\Games\\Tunic\\Tunic.exe", description: "A tiny fox explores a wondrous land in an isometric action-adventure inspired by old-school manuals.", notes: "" },

    /* ── GAMES · Emulated (ROMs run through an emulator) ── */
    { id: 109, domain: "game", title: "Chrono Trigger", status: "installed", gameType: "Emulated", platform: "SNES", developer: "Square", publisher: "Square", year: 1995, genres: ["JRPG", "Adventure"], rating: 5, playtime: 38, lastPlayed: "4 days ago", installSize: 1, installDir: "D:\\ROMs\\SNES", launcher: "D:\\Emulators\\RetroArch\\retroarch.exe -L snes9x \"D:\\ROMs\\SNES\\ChronoTrigger.sfc\"", description: "A time-spanning JRPG masterpiece: chase a thousand-year catastrophe across eras with a party you choose.", notes: "Run on Snes9x core. New Game+ for the 13 endings." },
    { id: 110, domain: "game", title: "Super Metroid", status: "installed", gameType: "Emulated", platform: "SNES", developer: "Nintendo R&D1", publisher: "Nintendo", year: 1994, genres: ["Metroidvania", "Action"], rating: 5, playtime: 14, lastPlayed: "last week", installSize: 1, installDir: "D:\\ROMs\\SNES", launcher: "D:\\Emulators\\RetroArch\\retroarch.exe -L snes9x \"D:\\ROMs\\SNES\\SuperMetroid.sfc\"", description: "Samus hunts the last Metroid through the depths of planet Zebes: the blueprint for the whole genre.", notes: "" },
    { id: 111, domain: "game", title: "The Legend of Zelda: Ocarina of Time", status: "archived", gameType: "Emulated", platform: "N64", developer: "Nintendo EAD", publisher: "Nintendo", year: 1998, genres: ["Action", "Adventure"], rating: 5, playtime: 52, lastPlayed: "5 months ago", installSize: 0, installDir: "", launcher: "", description: "Link travels through time to stop Ganondorf: the 3D action-adventure that defined a generation.", notes: "" },
  ]
};
