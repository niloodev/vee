import type { ILink } from "@/core/models/integrations";
import type { IItem } from "@/core/models/items";
import type {
  Connector,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";

const MAX_YEAR_GAP = 1;

export interface TitleChange {
  title: RemoteTitle;
  link: ILink;
  item: IItem;
}

export interface NewTitle {
  title: RemoteTitle;
  /** The item of the library that seems to be this same title. */
  match?: IItem;
}

export interface SyncPlan {
  changed: TitleChange[];
  incomplete: TitleChange[];
  created: NewTitle[];
}

export type Finder = (
  title: RemoteTitle,
  details?: TitleDetails,
) => IItem | undefined;

const isSameYear = (item: IItem, year?: number) =>
  item.year === undefined ||
  year === undefined ||
  Math.abs(item.year - year) <= MAX_YEAR_GAP;

/** Finds the item a title already has in the library. Each item is given only once. */
export const createFinder = (
  { titleKeys, itemKeys }: Pick<Connector, "titleKeys" | "itemKeys">,
  items: IItem[],
  links: ILink[],
) => {
  const taken = new Set(links.map((link) => link.itemUid));
  const byKey = new Map<string, IItem[]>();
  for (const item of items)
    for (const key of itemKeys(item))
      byKey.set(key, [...(byKey.get(key) ?? []), item]);

  const find: Finder = (title, details) =>
    titleKeys(title, details)
      .flatMap((key) => byKey.get(key) ?? [])
      .find(
        (item) =>
          item.uid !== undefined &&
          !taken.has(item.uid) &&
          isSameYear(item, details?.year),
      );

  return { find, take: (item: IItem) => void taken.add(item.uid ?? null) };
};

/** Compares what a service shows with what was seen before. A title deleted from Vee, or left out by the person, is not touched. */
export const planSync = (
  titles: RemoteTitle[],
  links: ILink[],
  items: IItem[],
  find: Finder,
): SyncPlan => {
  const linkOf = new Map(links.map((link) => [link.externalId, link]));
  const itemOf = new Map(items.map((item) => [item.uid, item]));
  const plan: SyncPlan = { changed: [], incomplete: [], created: [] };

  for (const title of titles) {
    const link = linkOf.get(title.externalId);
    if (!link) {
      plan.created.push({ title, match: find(title) });
      continue;
    }
    const item = link.itemUid === null ? undefined : itemOf.get(link.itemUid);
    if (!item) continue;
    if (link.seen !== title.seen) plan.changed.push({ title, link, item });
    if (link.written !== "") plan.incomplete.push({ title, link, item });
  }
  return plan;
};
