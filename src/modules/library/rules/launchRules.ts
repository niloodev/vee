import type { IAccount } from "@/core/models/account";
import type { IGameItem } from "@/core/models/items";
import type { LaunchCommand } from "@/core/models/launcher";
import type { Message } from "@/shared/i18n";

import { isSameLaunch } from "./itemRules";
import { messages } from "./launchRules.messages";

export const ROM_TOKEN = "{rom}";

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

type EmulatorDefaults = Pick<IAccount, "emulator" | "emulatorArgs">;

export type LaunchCommandResult =
  { ok: true; command: LaunchCommand } | { ok: false; error: Message };

/** Builds what will be run. Empty emulator fields of the game fall back to the ones in Settings. */
export const launchCommandOf = (
  game: IGameItem,
  defaults: EmulatorDefaults,
): LaunchCommandResult => {
  if (game.gameType === "Native")
    return {
      ok: true,
      command: { program: game.launcher, args: splitArgs(game.launcherArgs) },
    };

  const program = game.emulator || defaults.emulator;
  if (!program)
    return {
      ok: false,
      error: messages.noEmulator,
    };

  const args = splitArgs(
    game.launcherArgs || defaults.emulatorArgs || ROM_TOKEN,
  );
  const withRom = args.some((arg) => arg.includes(ROM_TOKEN))
    ? args
    : [...args, ROM_TOKEN];

  return {
    ok: true,
    command: {
      program,
      args: withRom.map((arg) => arg.replaceAll(ROM_TOKEN, game.launcher)),
      rom: game.launcher,
    },
  };
};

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
