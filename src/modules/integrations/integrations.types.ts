import type { IItem } from "@/core/models/items";
import type { IIntegration, ServiceId } from "@/core/models/integrations";
import type { IconName } from "@/shared/components/atoms";
import type { Message } from "@/shared/i18n";
import type { DomainId } from "@/shared/types";

/** A title as a service lists it, before anything is asked about it. */
export interface RemoteTitle {
  externalId: string;
  domain: DomainId;
  name: string;
  /** A few words for the person to recognize it. */
  about: Message;
  /** Progress or hours in the service, as text: any difference from the last one seen is a change. */
  seen: string;
  /** Whether it comes in without being chosen one by one. */
  isSuggested: boolean;
}

/** What a service, or an addon of it, tells about one title. */
export interface TitleDetails {
  title: string;
  year?: number;
  genres: string[];
  summary: string;
  developer: string;
  publisher: string;
  cover: string;
  banner: string;
  icon: string;
  /** Episodes, or the minutes of a film. */
  total: number;
  epDuration: number;
  value: number;
  epMinute: number;
  isWatched: boolean;
  /** False when it came from a fallback and is worth asking again. */
  isComplete: boolean;
}

/** `expired` asks the person to connect again. `offline` solves itself. */
export type Problem = "expired" | "offline";

export interface Reading {
  titles: RemoteTitle[];
  problem?: Problem;
}

export interface ReadOptions {
  integration: IIntegration;
  /** The last state seen of every title already known, by its id in the service. */
  known: ReadonlyMap<string, string>;
  /** Only what is on this computer, for when a file of the service changes. */
  isQuick: boolean;
}

export interface ChangeOptions {
  title: RemoteTitle;
  details: TitleDetails;
  /** The state seen before, or null when the item was not linked yet. */
  before: string | null;
}

export type ConnectResult =
  | {
      ok: true;
      account: Pick<IIntegration, "accountId" | "accountName" | "access">;
    }
  | { ok: false; error: Message | null };

/** All that is particular to a service. Nothing in here writes to it. */
export interface Connector {
  id: ServiceId;
  name: string;
  icon: IconName;
  about: Message;
  connectLabel: Message;
  waitingLabel: Message;
  /** Waits for the person to confirm outside of Vee. Aborting gives up without an error. */
  connect: (signal: AbortSignal) => Promise<ConnectResult>;
  /** Opens again the page where the connection is confirmed. */
  openAgain: () => Promise<void>;
  /** Deletes the saved access. */
  disconnect: () => Promise<boolean>;
  read: (options: ReadOptions) => Promise<Reading>;
  /** Null when nobody could say where the person is in the title. */
  details: (
    title: RemoteTitle,
    withImages: boolean,
  ) => Promise<TitleDetails | null>;
  /** Names a title goes by, the surest first, to find it in the library. */
  titleKeys: (title: RemoteTitle, details?: TitleDetails) => string[];
  itemKeys: (item: IItem) => string[];
  create: (title: RemoteTitle, details: TitleDetails | null) => IItem;
  change: (item: IItem, options: ChangeOptions) => IItem;
  /** The most minutes that fit between two states: a jump ahead is not time watched. */
  minutesBetween: (before: string, after: string) => number;
  /** Tells when the service writes its files on this computer. Gives back how to stop. */
  watch?: (integration: IIntegration, onChange: () => void) => () => void;
}
