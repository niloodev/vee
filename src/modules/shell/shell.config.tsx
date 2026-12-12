import { gamesModule } from "@/modules/games/games.config";
import type { LibraryModule } from "@/modules/library/library.types";
import { mediaModule } from "@/modules/media/media.config";

export const shellModules: LibraryModule[] = [mediaModule, gamesModule];
