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
  /** What the service calls this sort of title, when it matters. */
  kind?: string;
  /** Progress or hours in the service, as text: any difference from the last one seen is a change. */
  seen: string;
  /** Whether it comes in without being chosen one by one. */
  isSuggested: boolean;
  /** The service does not say its name now: enough to update the item, not to show it to the person. */
  isNameless?: boolean;
  /** The program of the service on this computer, when it is the one that opens the title. */
  program?: string;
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
  /** The service does not say where the person is, only that they got at least this far: the item never goes back to it. */
  isAtLeast?: boolean;
  /** Where the person was in the state seen before, to tell whether the item was changed in Vee since. */
  previous?: { value: number; epMinute: number };
  /** False when it came from a fallback and is worth asking again. */
  isComplete: boolean;
}

/** `expired` asks the person to connect again. `offline` solves itself. */
export type Problem = "expired" | "offline";

export interface Reading {
  titles: RemoteTitle[];
  problem?: Problem;
  /** What to tell the person, when it is not the connection. */
  error?: Message;
}

export interface ReadOptions {
  integration: IIntegration;
  /** The last state seen of every title already known, by its id in the service. */
  known: ReadonlyMap<string, string>;
  /** Only what is on this computer, for when a file of the service changes. */
  isQuick: boolean;
}

export interface DetailsOptions {
  withImages: boolean;
  /** The state seen before, or null when there is none. */
  before: string | null;
}

export interface ChangeOptions {
  title: RemoteTitle;
  details: TitleDetails;
  /** The state seen before, or null when the item was not linked yet. */
  before: string | null;
  /** The total the service told before. Another one in the item was typed by the person. */
  lastTotal: number;
}

/** How to get a key, for who never did it. */
export interface KeyGuide {
  name: string;
  steps: Message[];
  maxLength: number;
  /** Finds the key in the middle of what was pasted, such as a whole line of the page. */
  pattern?: RegExp;
  openPage: () => Promise<Message | null>;
  /** What is wrong with the key, or null when it works. */
  check: (key: string) => Promise<Message | null>;
}

export type Account = Pick<IIntegration, "accountId" | "accountName">;

export interface ConnectOptions {
  /** One of the accounts of this computer. Without it, the one in use. */
  accountId?: string;
  /** Asks for the login that reaches the whole library, even when this computer already tells a part. */
  isFull?: boolean;
  /** A key of the person, already checked, that reaches the whole library without the login. */
  key?: string;
}

export type ConnectResult =
  | { ok: true; account: Account & Pick<IIntegration, "access"> }
  | { ok: false; error: Message | null };

/** All that is particular to a service. Nothing in here writes to it. */
export interface Connector {
  id: ServiceId;
  name: string;
  icon: IconName;
  about: Message;
  connectLabel: Message;
  waitingLabel: Message;
  /** What `openAgain` does, when it is not opening a page again. */
  openAgainLabel?: Message;
  /** For a service that already works with what this computer has: how to reach the rest. */
  full?: {
    label: Message;
    about: Message;
    /** Another way there, for when the login does not work. */
    guideOf?: (account: Account) => KeyGuide;
  };
  /** Accounts that can be read without a login, the one in use first. */
  accounts?: () => Promise<Account[]>;
  /** Waits for the person to confirm outside of Vee. Aborting gives up without an error. */
  connect: (
    signal: AbortSignal,
    options?: ConnectOptions,
  ) => Promise<ConnectResult>;
  /** Opens again the page where the connection is confirmed, when there is one. */
  openAgain?: () => Promise<Message | null>;
  /** Deletes the saved access. */
  disconnect: () => Promise<boolean>;
  read: (options: ReadOptions) => Promise<Reading>;
  /** Null when nobody could say where the person is in the title. */
  details: (
    title: RemoteTitle,
    options: DetailsOptions,
  ) => Promise<TitleDetails | null>;
  /** Names a title goes by, the surest first, to find it in the library. */
  titleKeys: (title: RemoteTitle, details?: TitleDetails) => string[];
  itemKeys: (item: IItem) => string[];
  create: (title: RemoteTitle, details: TitleDetails | null) => IItem;
  change: (item: IItem, options: ChangeOptions) => IItem;
  /** The most minutes that fit between two states: a jump ahead is not time watched. */
  minutesBetween: (before: string, after: string) => number;
  /** Opens the title of an item in the service. */
  outside?: {
    label: Message;
    open: (externalId: string, item: IItem) => Promise<Message | null>;
  };
  /** Tells when the service writes its files on this computer. Gives back how to stop. */
  watch?: (integration: IIntegration, onChange: () => void) => () => void;
}
