import { z } from "zod";

export const SHORTCUT_PLACES = ["desktop", "startMenu"] as const;

export const shortcutPlaceSchema = z.enum(SHORTCUT_PLACES);

/** Where a game has a shortcut now. What is on the taskbar, only the person can take out. */
export const shortcutPlacesSchema = z.object({
  desktop: z.boolean(),
  startMenu: z.boolean(),
  taskbar: z.boolean(),
});

export const shortcutGameSchema = z.object({
  uid: z.string().min(1).max(64),
  title: z.string().min(1),
  /** The same picture as PNG in every size of `ICON_SIZES`, or none to use the icon of Vee. */
  icons: z.array(z.string()),
});

export const pinnedSchema = z.enum(["yes", "no", "unavailable"]);
