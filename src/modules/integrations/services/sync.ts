import { createBackup } from "@/core/controllers/backup";
import { getLinks, saveLink } from "@/core/controllers/integrations";
import { linkSchema } from "@/core/models/integrations";
import type {
  IIntegration,
  ILink,
  ServiceId,
} from "@/core/models/integrations";
import type { IItem } from "@/core/models/items";
import {
  completeItem,
  createFinder,
  planSync,
  writtenIn,
  writtenOver,
} from "@/modules/integrations/engine";
import type { NewTitle, TitleChange } from "@/modules/integrations/engine";
import type {
  DetailsOptions,
  Problem,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { normalizeItem } from "@/modules/library/rules";
import {
  addItem,
  asWhole,
  changeItem,
  inOrder,
  trackProgress,
} from "@/modules/library/services";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import { refreshOutsideLinks } from "./outside";
import { alone } from "./queue";
import { messages } from "./services.messages";
import {
  changeIntegration,
  integrationOf,
  NotStored,
  roundOf,
  startWork,
} from "./work";
import type { Work } from "./work";

/** After this long without an answer the person is told, once. */
export const STALE_AFTER = 24 * 60 * 60_000;
const DETAILS_AT_ONCE = 4;
const RETRIES_PER_SYNC = 10;
/** Titles that came in when nobody could describe them. */
const FIRST_LOOKS_PER_SYNC = 40;
const MAX_TITLES = 20_000;

export type SyncOutcome =
  | { ok: true; added: number; changed: number }
  | {
      ok: false;
      /** `cancelled` is the person changing their mind: nothing to say about it. */
      problem: Problem | "failed" | "cancelled";
      /** Whether this is the first time the person hears about it. */
      isNews: boolean;
      error?: Message;
    };

const CANCELLED: SyncOutcome = {
  ok: false,
  problem: "cancelled",
  isNews: false,
};

const stored = <T>(result: { payload: T } | { error: Message }): T => {
  if ("error" in result) throw new NotStored(result.error);
  return result.payload;
};

const done = <T extends { ok: true }>(
  result: T | { ok: false; error: Message },
): T => {
  if (!result.ok) throw new NotStored(result.error);
  return result;
};

const reasonOf = (error: unknown, what: string): Message => {
  if (error instanceof NotStored) return error.reason;
  console.error(`${what} failed:`, error);
  return messages.unexpected;
};

const chunksOf = <T>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, index) =>
    list.slice(index * size, (index + 1) * size),
  );

/** One title that cannot be described does not stop the others. */
const describe = async (
  { connector }: Work,
  title: RemoteTitle,
  options: DetailsOptions,
): Promise<TitleDetails | null> => {
  try {
    return await connector.details(title, options);
  } catch (error) {
    console.error(`Details from ${connector.id} failed:`, error);
    return null;
  }
};

const linkTo = async (
  { connector }: Work,
  { title }: NewTitle,
  itemUid: string | null,
  rest: Partial<ILink> = {},
) =>
  stored(
    await saveLink({
      service: connector.id,
      externalId: title.externalId,
      itemUid,
      seen: title.seen,
      written: "",
      ...rest,
      total: rest.total ?? 0,
    }),
  );

/** Counts what worked and keeps the first reason of what did not, title by title. */
const createTally = () => {
  let count = 0;
  let error: Message | undefined;
  return {
    of: async (work: () => Promise<boolean>) => {
      try {
        if (await work()) count += 1;
      } catch (reason) {
        error ??= reasonOf(reason, "A title");
      }
    },
    count: () => count,
    error: () => error,
  };
};

/** True when something changed in the item, and not just in what the service keeps about it. */
const applyChange = async (
  work: Work,
  { title, link, item }: TitleChange,
): Promise<boolean> => {
  const { store, connector, isCurrent } = work;
  const before = link.seen === "" ? null : link.seen;
  const details = await describe(work, title, { withImages: false, before });
  const { items, upsertItem, setMonthMinutes } = store.getState();
  const isThere = items.data.some(({ uid }) => uid === item.uid);
  if (!details || item.id === undefined || !isThere || !isCurrent())
    return false;

  let isDifferent = false;
  let { written } = link;
  const change = <Item extends IItem>(current: Item) => {
    const next = normalizeItem(
      connector.change(current, {
        title,
        details,
        before,
        lastTotal: link.total,
      }),
    ) as Item;
    isDifferent = JSON.stringify(next) !== JSON.stringify(current);
    if (written !== "") written = writtenOver(current, next, link.written);
    return next;
  };
  const limit =
    before === null ? 0 : connector.minutesBetween(before, title.seen);

  done(
    item.domain === "media"
      ? await trackProgress({
          id: item.id,
          step: change,
          countMinutes: (minutes) => Math.max(0, Math.min(limit, minutes)),
          upsertItem,
          setMonthMinutes,
        })
      : await changeItem({ id: item.id, change, upsertItem }),
  );
  // It never goes down, or a total that Vee wrote would look typed.
  const total = Math.max(details.total, link.total);
  stored(await saveLink({ ...link, seen: title.seen, written, total }));
  return isDifferent;
};

/** Asks again for the details that came from a fallback. */
const complete = async (
  work: Work,
  { title, link: { service, externalId }, item }: TitleChange,
): Promise<boolean> => {
  const { store, isCurrent } = work;
  const details = await describe(work, title, {
    withImages: true,
    before: null,
  });
  if (!details?.isComplete || item.id === undefined || !isCurrent())
    return false;
  // The change that came just before may have written more.
  const link = stored(await getLinks(service)).find(
    (one) => one.externalId === externalId,
  );
  if (!link) return false;
  done(
    await changeItem({
      id: item.id,
      change: (current) => completeItem(current, link.written, details),
      upsertItem: store.getState().upsertItem,
    }),
  );
  stored(await saveLink({ ...link, written: "" }));
  return true;
};

const linkExisting = async (
  work: Work,
  entry: NewTitle,
  item: IItem,
  details: TitleDetails | null,
) => {
  if (item.id === undefined || !item.uid) return null;
  let written = writtenOver(item, item);
  if (details)
    done(
      await changeItem({
        id: item.id,
        change: (current) => {
          const next = work.connector.change(current, {
            title: entry.title,
            details,
            before: null,
            lastTotal: 0,
          });
          written = details.isComplete ? "" : writtenOver(current, next);
          return next;
        },
        upsertItem: work.store.getState().upsertItem,
      }),
    );
  return linkTo(work, entry, item.uid, {
    seen: details ? entry.title.seen : "",
    written,
    total: details?.total,
  });
};

const createLinked = async (
  work: Work,
  entry: NewTitle,
  details: TitleDetails | null,
) => {
  const { item } = done(
    await addItem({
      item: work.connector.create(entry.title, details),
      upsertItem: work.store.getState().upsertItem,
    }),
  );
  return linkTo(work, entry, item.uid ?? null, {
    seen: details ? entry.title.seen : "",
    written: details?.isComplete ? "" : writtenIn(item),
    total: details?.total,
  });
};

/** Brings titles in, a few questions at a time and one write after the other. */
const bringIn = async (
  work: Work,
  chosen: NewTitle[],
  known: ILink[],
  onProgress?: (count: number) => void,
) => {
  const { store, connector, isCurrent } = work;
  const tally = createTally();
  const links = [...known];
  let passed = 0;

  for (const chunk of chunksOf(chosen, DETAILS_AT_ONCE)) {
    const details = await Promise.all(
      chunk.map(({ title }) =>
        describe(work, title, { withImages: true, before: null }),
      ),
    );
    for (const [index, entry] of chunk.entries()) {
      if (!isCurrent()) return tally;
      await tally.of(async () => {
        const found = details[index];
        const { data } = store.getState().items;
        const item = createFinder(
          connector,
          data,
          links,
        )(entry.title, found ?? undefined);
        const link = item
          ? await linkExisting(work, entry, item, found)
          : await createLinked(work, entry, found);
        if (link) links.push(link);
        return link !== null;
      });
      passed += 1;
      onProgress?.(passed);
    }
  }
  return tally;
};

const isUsable = ({ externalId, seen, name }: RemoteTitle) =>
  name.trim() !== "" &&
  linkSchema.pick({ externalId: true, seen: true }).safeParse({
    externalId,
    seen,
  }).success;

const readService = async (
  { store, connector }: Work,
  integration: IIntegration,
  isQuick: boolean,
) => {
  const links = stored(await getLinks(connector.id));
  const reading = await connector.read({
    integration,
    known: new Map(links.map((link) => [link.externalId, link.seen])),
    isQuick,
  });
  const { data } = store.getState().items;
  return {
    links,
    problem: reading.problem,
    reason: reading.error,
    plan: planSync(
      reading.titles.filter(isUsable).slice(0, MAX_TITLES),
      links,
      data,
      createFinder(connector, data, links),
    ),
  };
};

/** Expired access is told on the first time. Any other trouble, only when it lasts for more than a day. */
const report = async (
  { store, connector, isCurrent }: Work,
  problem: Problem | "failed",
  error?: Message,
): Promise<SyncOutcome> => {
  const integration = integrationOf(store, connector.id);
  if (!integration || !isCurrent()) return CANCELLED;

  if (problem === "expired") {
    const isNews = !integration.needsReconnect;
    if (isNews)
      await changeIntegration(store, connector.id, { needsReconnect: true });
    return { ok: false, problem, isNews };
  }
  const { lastSyncAt, staleNotified } = integration;
  const isStale =
    lastSyncAt !== null && Date.now() - Date.parse(lastSyncAt) > STALE_AFTER;
  const isNews = isStale && !staleNotified;
  if (isNews)
    await changeIntegration(store, connector.id, { staleNotified: true });
  return { ok: false, problem, isNews, error };
};

const nextTurn = new Map<string, number>();

/** Takes turns, so the ones that never complete do not hold the others. */
const pickSome = (turn: string, waiting: TitleChange[], limit: number) => {
  const start = (nextTurn.get(turn) ?? 0) % Math.max(1, waiting.length);
  nextTurn.set(turn, start + limit);
  return [...waiting.slice(start), ...waiting.slice(0, start)].slice(0, limit);
};

const isFirstLook = ({ link }: TitleChange) => link.seen === "";

const runSync = async (
  work: Work,
  integration: IIntegration,
  isQuick: boolean,
): Promise<SyncOutcome> => {
  const { store, connector, isCurrent } = work;
  const { plan, links, problem, reason } = await readService(
    work,
    integration,
    isQuick,
  );

  const changes = createTally();
  const followed = [
    ...plan.changed.filter((change) => !isFirstLook(change)),
    ...pickSome(
      `${connector.id}:first`,
      plan.changed.filter(isFirstLook),
      FIRST_LOOKS_PER_SYNC,
    ),
  ];
  for (const change of followed)
    if (isCurrent()) await changes.of(() => applyChange(work, change));
  if (!isQuick)
    for (const entry of pickSome(
      `${connector.id}:better`,
      plan.incomplete,
      RETRIES_PER_SYNC,
    ))
      if (isCurrent()) await changes.of(() => complete(work, entry));

  const arrivals = await bringIn(
    work,
    integration.imported
      ? plan.created.filter(({ title }) => title.isSuggested)
      : [],
    links,
  );
  if (arrivals.count() > 0) await refreshOutsideLinks(store);

  if (!isCurrent()) return CANCELLED;
  const error = changes.error() ?? arrivals.error();
  if (isQuick) return { ok: true, added: 0, changed: changes.count() };
  if (problem) return report(work, problem, reason);
  if (error) return report(work, "failed", error);
  await changeIntegration(store, connector.id, {
    needsReconnect: false,
    staleNotified: false,
    ...(integration.imported && { lastSyncAt: new Date().toISOString() }),
  });
  return { ok: true, added: arrivals.count(), changed: changes.count() };
};

interface RunningSync {
  isQuick: boolean;
  round: number;
  /** Something changed after this one had already looked. */
  isLate: boolean;
  outcome: Promise<SyncOutcome>;
}

const synchronizing = new Map<ServiceId, RunningSync>();

const syncNow = async (
  store: AppStoreApi,
  service: ServiceId,
  isQuick: boolean,
): Promise<SyncOutcome> => {
  const integration = integrationOf(store, service);
  const { integrations, items, changeService } = store.getState();
  const { status } = integrations.services[service].activity;
  if (!integration || status === "connecting" || items.status !== "ready")
    return CANCELLED;

  const work = startWork(store, service);
  if (!isQuick)
    changeService(service, { activity: { status: "syncing" }, error: null });
  try {
    return await runSync(work, integration, isQuick);
  } catch (error) {
    const reason = reasonOf(error, `Sync of ${service}`);
    return isQuick ? CANCELLED : await report(work, "failed", reason);
  } finally {
    if (!isQuick && work.isCurrent())
      changeService(service, { activity: { status: "idle" } });
  }
};

/** Brings what changed in a service. Whoever asks while it runs gets the answer of that one, unless it is only a quick look. */
export function syncService(
  store: AppStoreApi,
  service: ServiceId,
  { isQuick = false } = {},
): Promise<SyncOutcome> {
  const current = synchronizing.get(service);
  if (current?.round === roundOf(service)) {
    if (isQuick) {
      current.isLate = true;
      return current.outcome;
    }
    if (!current.isQuick) return current.outcome;
  }

  const entry: RunningSync = {
    isQuick,
    round: roundOf(service),
    isLate: false,
    outcome: asWhole(() =>
      alone(service, () => syncNow(store, service, isQuick)),
    ).finally(() => {
      if (synchronizing.get(service) !== entry) return;
      synchronizing.delete(service);
      if (entry.isLate) void syncService(store, service, { isQuick: true });
    }),
  };
  synchronizing.set(service, entry);
  return entry.outcome;
}

/** Reads the service and shows what could come in, for the person to choose. Changes nothing. */
export const previewImport = (
  store: AppStoreApi,
  service: ServiceId,
): Promise<SyncOutcome> =>
  alone(service, async () => {
    const integration = integrationOf(store, service);
    const { items, changeService, setImportPreview } = store.getState();
    if (!integration || items.status !== "ready") return CANCELLED;

    const work = startWork(store, service);
    changeService(service, { activity: { status: "reading" }, error: null });
    try {
      const { plan, problem, reason } = await readService(
        work,
        integration,
        false,
      );
      if (!work.isCurrent()) return CANCELLED;
      if (problem) return await report(work, problem, reason);
      const titles = [...plan.created, ...plan.leftOut];
      setImportPreview({
        service,
        titles: titles.filter(({ title }) => !title.isNameless),
      });
      return { ok: true, added: 0, changed: 0 };
    } catch (error) {
      const reason = reasonOf(error, `Preview of ${service}`);
      return await report(work, "failed", reason);
    } finally {
      if (work.isCurrent())
        changeService(service, { activity: { status: "idle" } });
    }
  });

export type ImportOutcome =
  | { ok: true; added: number; failed: number }
  /** Without an error, the person gave up. */
  | { ok: false; error: Message | null };

const runImport = async (
  work: Work,
  titles: NewTitle[],
  chosenIds: ReadonlySet<string>,
): Promise<ImportOutcome> => {
  const { store, connector, isCurrent } = work;
  const isChosen = ({ title }: NewTitle) => chosenIds.has(title.externalId);
  const links = stored(await getLinks(connector.id));
  // A sync may have brought some of them in while the person was choosing.
  const uids = new Set(store.getState().items.data.map(({ uid }) => uid));
  const present = new Set(
    links
      .filter(({ itemUid }) => itemUid !== null && uids.has(itemUid))
      .map(({ externalId }) => externalId),
  );
  const chosen = titles.filter(
    (entry) => isChosen(entry) && !present.has(entry.title.externalId),
  );
  const total = chosen.length;
  const show = (count: number) => {
    if (isCurrent())
      store.getState().changeService(connector.id, {
        activity: { status: "importing", done: count, total },
        error: null,
      });
  };

  show(0);
  stored(await inOrder(createBackup));
  const linked = new Set(links.map(({ externalId }) => externalId));
  for (const entry of titles) {
    if (!isCurrent()) return { ok: false, error: null };
    const { externalId, isSuggested } = entry.title;
    if (!isChosen(entry) && isSuggested && !linked.has(externalId))
      await linkTo(work, entry, null);
  }

  const tally = await bringIn(work, chosen, links, show);
  if (!isCurrent()) return { ok: false, error: null };
  await changeIntegration(store, connector.id, {
    imported: true,
    lastSyncAt: new Date().toISOString(),
  });
  await refreshOutsideLinks(store);
  return { ok: true, added: tally.count(), failed: total - tally.count() };
};

/** Backs up, brings in the chosen titles and remembers the suggested ones left out. From here on, the rest is automatic. */
export const importChosen = (
  store: AppStoreApi,
  service: ServiceId,
  titles: NewTitle[],
  chosenIds: ReadonlySet<string>,
): Promise<ImportOutcome> =>
  asWhole(() =>
    alone(service, async () => {
      if (!integrationOf(store, service)) return { ok: false, error: null };
      const work = startWork(store, service);
      try {
        return await runImport(work, titles, chosenIds);
      } catch (error) {
        return { ok: false, error: reasonOf(error, `Import of ${service}`) };
      } finally {
        if (work.isCurrent())
          store
            .getState()
            .changeService(service, { activity: { status: "idle" } });
      }
    }),
  );
