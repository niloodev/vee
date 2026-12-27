import { MAX_LAUNCH } from "@/core/models/items";

const ROM_TOKEN = "{rom}";

const textOf = (value: unknown) => (typeof value === "string" ? value : "");

const isInsideQuotes = (args: string, at: number) =>
  args.slice(0, at).split('"').length % 2 === 0;

const argsWith = (args: string, rom: string) => {
  const at = args.indexOf(ROM_TOKEN);
  if (at < 0) return `${args} "${rom}"`.trim();
  const path = isInsideQuotes(args, at) ? rom : `"${rom}"`;
  return args.replaceAll(ROM_TOKEN, () => path);
};

const isEmulated = (raw: Record<string, unknown>) =>
  raw.domain === "games" && raw.gameType === "Emulated";

/** An emulated game with no emulator or no arguments used the ones in Settings, which a file never had. */
export const usedSettings = (raw: Record<string, unknown>) =>
  isEmulated(raw) && !(textOf(raw.emulator) && textOf(raw.launcherArgs));

/** Files from before version 2 have emulated games, with the ROM as the launcher. It becomes a common game, like migration 15 does in the database: the emulator opens it, and the ROM is one of the arguments. */
export const withoutEmulator = (
  raw: Record<string, unknown>,
): Record<string, unknown> => {
  if (!isEmulated(raw)) return raw;
  const rom = textOf(raw.launcher);
  const args = textOf(raw.launcherArgs);
  // Too long for an item: left as it is, for the schema to refuse.
  if (Math.max(rom.length, args.length) > MAX_LAUNCH) return raw;
  return {
    ...raw,
    launcher: textOf(raw.emulator),
    launcherArgs: rom
      ? argsWith(args, rom)
      : args.replaceAll(`"${ROM_TOKEN}"`, "").replaceAll(ROM_TOKEN, "").trim(),
  };
};
