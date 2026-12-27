import type { ILink } from "@/core/models/integrations";
import type { IItem } from "@/core/models/items";
import type {
  Connector,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";

const MAX_YEAR_GAP = 1;
/** Starts a key that says for sure which title it is, whatever its name or year. */
export const EXACT = "id:";

export interface TitleChange {
  title: RemoteTitle;
  link: ILink;
  item: IItem;
}

export interface NewTitle {
  title: RemoteTitle;
  /** Whether it comes chosen in the preview. */
  isChosen: boolean;
  /** Whether the person already said no to it, or deleted it from Vee. */
  isLeftOut: boolean;
  /** The item of the library that seems to be this same title. */
  match?: IItem;
}

export interface SyncPlan {
  changed: TitleChange[];
  incomplete: TitleChange[];
  created: NewTitle[];
  /** Not in the library by choice of the person: left out before, or deleted from Vee. */
  leftOut: NewTitle[];
}

export type Finder = (
  title: RemoteTitle,
  details?: TitleDetails,
) => IItem | undefined;

const isSameYear = (item: IItem, year?: number) =>
  item.year === undefined ||
  year === undefined ||
  Math.abs(item.year - year) <= MAX_YEAR_GAP;

/** Finds the item a title already has in the library, among the ones without a link. */
export const createFinder = (
  { titleKeys, itemKeys }: Pick<Connector, "titleKeys" | "itemKeys">,
  items: IItem[],
  links: ILink[],
): Finder => {
  const taken = new Set(links.map((link) => link.itemUid));
  const byKey = new Map<string, IItem[]>();
  for (const item of items)
    for (const key of itemKeys(item))
      byKey.set(key, [...(byKey.get(key) ?? []), item]);

  return (title, details) =>
    titleKeys(title, details)
      .flatMap((key) =>
        (byKey.get(key) ?? []).filter(
          (item) => key.startsWith(EXACT) || isSameYear(item, details?.year),
        ),
      )
      .find(({ uid }) => uid !== undefined && !taken.has(uid));
};

/** Compares what a service shows with what was seen before. A title deleted from Vee, or left out by the person, only comes back if they choose it. */
export const planSync = (
  titles: RemoteTitle[],
  links: ILink[],
  items: IItem[],
  find: Finder,
): SyncPlan => {
  const linkOf = new Map(links.map((link) => [link.externalId, link]));
  const itemOf = new Map(items.map((item) => [item.uid, item]));
  const plan: SyncPlan = {
    changed: [],
    incomplete: [],
    created: [],
    leftOut: [],
  };

  for (const title of titles) {
    const link = linkOf.get(title.externalId);
    if (!link) {
      plan.created.push({
        title,
        isChosen: title.isSuggested,
        isLeftOut: false,
        match: find(title),
      });
      continue;
    }
    const item = link.itemUid === null ? undefined : itemOf.get(link.itemUid);
    if (!item) {
      plan.leftOut.push({
        title,
        isChosen: false,
        isLeftOut: true,
        match: find(title),
      });
      continue;
    }
    if (link.seen !== title.seen) plan.changed.push({ title, link, item });
    if (link.written !== "") plan.incomplete.push({ title, link, item });
  }
  return plan;
};
