import type { IGameItem, IItem } from "@/core/models/items";
import type { LaunchCommand } from "@/core/models/launcher";

import { isSameLaunch } from "./itemRules";

/** Splits a command line like Windows does for the common cases: spaces separate, double quotes group. */
export const splitArgs = (text: string) => {
  const args: string[] = [];
  let current = "";
  let quoted = false;
  let started = false;

  for (const char of text) {
    if (char === '"') {
      quoted = !quoted;
      started = true;
    } else if (/\s/.test(char) && !quoted) {
      if (started) args.push(current);
      current = "";
      started = false;
    } else {
      current += char;
      started = true;
    }
  }
  if (started) args.push(current);
  return args;
};

export const canLaunch = (game: IGameItem) =>
  game.status === "installed" && game.launcher !== "";

/** A shortcut opens the game through Vee, so there must be something to open. */
export const canHaveShortcut = (item: IItem): item is IGameItem =>
  item.domain === "games" && item.launcher !== "" && Boolean(item.uid);

export const launchCommandOf = (game: IGameItem): LaunchCommand => ({
  program: game.launcher,
  args: splitArgs(game.launcherArgs),
});

export const describeCommand = ({ program, args }: LaunchCommand) =>
  [program, ...args]
    .map((part) => (/\s/.test(part) || part === "" ? `"${part}"` : part))
    .join(" ");

/** Launch data from outside the app has to be confirmed again, unless it is the same that was already confirmed. */
export const trustAfterImport = (
  incoming: IGameItem,
  stored?: IGameItem,
): IGameItem => {
  const isSame = stored !== undefined && isSameLaunch(stored, incoming);
  return { ...incoming, launcherTrusted: isSame && stored.launcherTrusted };
};
