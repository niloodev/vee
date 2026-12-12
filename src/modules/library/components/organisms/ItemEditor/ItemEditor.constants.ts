import type { DomainId } from "@/shared/types";

export const GENRE_SUGGESTIONS: Record<DomainId, string[]> = {
  media: [
    "Sci-Fi",
    "Drama",
    "Comedy",
    "Thriller",
    "Documentary",
    "Fantasy",
    "Horror",
    "Crime",
    "Animation",
  ],
  games: [
    "Action",
    "RPG",
    "Metroidvania",
    "Roguelike",
    "Strategy",
    "Shooter",
    "Platformer",
    "Puzzle",
    "Adventure",
    "Indie",
  ],
};

export const LAUNCH_FIELDS = [
  "gameType",
  "launcher",
  "emulator",
  "launcherArgs",
];
