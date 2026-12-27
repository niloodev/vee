import type { ControllerResult } from "@/core/controllers/controllers.types";
import type { TitleDetails } from "@/modules/integrations/integrations.types";
import type { Message } from "@/shared/i18n";
import { BANNER_LIMITS, COVER_LIMITS, ICON_LIMITS } from "@/shared/utils";

const LOOK_EVERY = 60_000;

/** The images of a game, by what each one is for. */
export const SHAPE_LIMITS = {
  cover: COVER_LIMITS,
  banner: BANNER_LIMITS,
  icon: ICON_LIMITS,
};

/** A game has no episodes: only the words and the images change from this. */
export const NO_DETAILS: TitleDetails = {
  title: "",
  genres: [],
  summary: "",
  developer: "",
  publisher: "",
  cover: "",
  banner: "",
  icon: "",
  total: 0,
  epDuration: 0,
  value: 0,
  epMinute: 0,
  isWatched: false,
  isComplete: true,
};

/** Looks every minute at when the files of a service were written, and tells when it changes. */
export const watchStamp = (
  getStamp: () => Promise<ControllerResult<string, Message>>,
  onChange: () => void,
) => {
  let last: string | null = null;
  const look = async () => {
    const stamp = await getStamp();
    if ("error" in stamp) return;
    if (last !== null && stamp.payload !== last) onChange();
    last = stamp.payload;
  };
  void look();
  const timer = setInterval(() => void look(), LOOK_EVERY);
  return () => clearInterval(timer);
};
