import { createBackup } from "@/core/controllers/backup";
import { getLinks, saveLink } from "@/core/controllers/integrations";
import type {
  IIntegration,
  ILink,
  ServiceId,
} from "@/core/models/integrations";
import type { IItem } from "@/core/models/items";
import { connectorOf } from "@/modules/integrations/connectors";
import {
  completeItem,
  createFinder,
  planSync,
  writtenIn,
} from "@/modules/integrations/engine";
import type { NewTitle, TitleChange } from "@/modules/integrations/engine";
import type {
  Connector,
  Problem,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import {
  addItem,
  asWhole,
  changeItem,
  inOrder,
  trackProgress,
} from "@/modules/library/services";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import { alone } from "./queue";
import { changeIntegration, integrationOf } from "./session";

/** After this long without an answer the person is told, once. */
export const STALE_AFTER = 24 * 60 * 60_000;
const DETAILS_AT_ONCE = 4;
const RETRIES_PER_SYNC = 10;

export type SyncOutcome =
  | { ok: true; added: number; changed: number }
  | {
      ok: false;
      problem: Problem | "failed";
      /** Whether this is the first time the person hears about it. */
      isNews: boolean;
      error?: Message;
    };

const FAILED: SyncOutcome = { ok: false, problem: "failed", isNews: false };

interface Work {
  store: AppStoreApi;
  connector: Connector;
}

const chunksOf = <T>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, index) =>
    list.slice(index * size, (index + 1) * size),
  );

const linkTo = (
  { connector }: Work,
  { title }: NewTitle,
  itemUid: string | null,
  rest: Partial<ILink> = {},
) =>
  saveLink({
    service: connector.id,
    externalId: title.externalId,
    itemUid,
    seen: title.seen,
    written: "",
    ...rest,
  });

const applyChange = async (
  { store, connector }: Work,
  { title, link, item }: TitleChange,
) => {
  if (!integrationOf(store, connector.id)) return false;
  const details = await connector.details(title, false);
  if (!details || item.id === undefined) return false;

  const { upsertItem, setMonthMinutes } = store.getState();
  const before = link.seen === "" ? null : link.seen;
  const change = <Item extends IItem>(current: Item) =>
    connector.change(current, { title, details, before }) as Item;
  const limit =
    before === null ? 0 : connector.minutesBetween(before, title.seen);

  const saved =
    item.domain === "media"
      ? await trackProgress({
          id: item.id,
          step: change,
          countMinutes: (minutes) => Math.min(limit, Math.max(0, minutes)),
          upsertItem,
          setMonthMinutes,
        })
      : await changeItem({ id: item.id, change, upsertItem });
  if (!saved.ok) return false;
  return !("error" in (await saveLink({ ...link, seen: title.seen })));
};

/** Asks again for the details that came from a fallback. */
const complete = async (
  { store, connector }: Work,
  { title, link, item }: TitleChange,
) => {
  if (!integrationOf(store, connector.id)) return;
  const details = await connector.details(title, true);
  if (!details?.isComplete || item.id === undefined) return;
  const saved = await changeItem({
    id: item.id,
    change: (current) => completeItem(current, link.written, details),
    upsertItem: store.getState().upsertItem,
  });
  if (!saved.ok) return;
  const stored = await getLinks(link.service);
  const current =
    "error" in stored
      ? undefined
      : stored.payload.find(({ externalId }) => externalId === link.externalId);
  if (current) await saveLink({ ...current, written: "" });
};

/** Brings titles in, a few questions at a time and one write after the other. Gives how many got in. */
const bringIn = async (
  work: Work,
  chosen: NewTitle[],
  links: ILink[],
  onProgress?: (done: number) => void,
) => {
  const { store, connector } = work;
  const { items, upsertItem } = store.getState();
  const finder = createFinder(connector, items.data, links);

  const linkExisting = async (
    entry: NewTitle,
    item: IItem,
    details: TitleDetails | null,
  ) => {
    finder.take(item);
    if (item.id === undefined || !item.uid) return false;
    if (details) {
      const saved = await changeItem({
        id: item.id,
        change: (current) =>
          connector.change(current, {
            title: entry.title,
            details,
            before: null,
          }),
        upsertItem,
      });
      if (!saved.ok) return false;
    }
    const seen = details ? entry.title.seen : "";
    return !("error" in (await linkTo(work, entry, item.uid, { seen })));
  };

  const bring = async (entry: NewTitle, details: TitleDetails | null) => {
    if (!integrationOf(store, connector.id)) return false;
    const existing = finder.find(entry.title, details ?? undefined);
    if (existing) return linkExisting(entry, existing, details);

    const added = await addItem({
      item: connector.create(entry.title, details),
      upsertItem,
    });
    if (!added.ok || !added.item.uid) return false;
    const linked = await linkTo(work, entry, added.item.uid, {
      seen: details ? entry.title.seen : "",
      written: writtenIn(added.item, details?.isComplete ?? false),
    });
    return !("error" in linked);
  };

  let brought = 0;
  let done = 0;
  for (const chunk of chunksOf(chosen, DETAILS_AT_ONCE)) {
    if (!integrationOf(store, connector.id)) break;
    const details = await Promise.all(
      chunk.map(({ title }) => connector.details(title, true)),
    );
    for (const [index, entry] of chunk.entries()) {
      if (await bring(entry, details[index])) brought += 1;
      done += 1;
      onProgress?.(done);
    }
  }
  return brought;
};

const readService = async (
  { store, connector }: Work,
  integration: IIntegration,
  isQuick: boolean,
) => {
  const stored = await getLinks(connector.id);
  if ("error" in stored) return { ok: false as const, error: stored.error };
  const links = stored.payload;
  const reading = await connector.read({
    integration,
    known: new Map(links.map((link) => [link.externalId, link.seen])),
    isQuick,
  });
  const { items } = store.getState();
  const { find } = createFinder(connector, items.data, links);
  return {
    ok: true as const,
    links,
    problem: reading.problem,
    plan: planSync(reading.titles, links, items.data, find),
  };
};

const reportProblem = async (
  store: AppStoreApi,
  service: ServiceId,
  problem: Problem,
): Promise<SyncOutcome> => {
  const integration = integrationOf(store, service);
  if (!integration) return { ok: false, problem, isNews: false };

  if (problem === "expired") {
    const isNews = !integration.needsReconnect;
    if (isNews)
      await changeIntegration(store, service, { needsReconnect: true });
    return { ok: false, problem, isNews };
  }
  const { lastSyncAt, staleNotified } = integration;
  const isStale =
    lastSyncAt !== null && Date.now() - Date.parse(lastSyncAt) > STALE_AFTER;
  const isNews = isStale && !staleNotified;
  if (isNews) await changeIntegration(store, service, { staleNotified: true });
  return { ok: false, problem, isNews };
};

const runSync = async (
  store: AppStoreApi,
  service: ServiceId,
  isQuick: boolean,
): Promise<SyncOutcome> => {
  const integration = integrationOf(store, service);
  if (!integration || store.getState().items.status !== "ready") return FAILED;

  const work = { store, connector: connectorOf(service) };
  const reading = await readService(work, integration, isQuick);
  if (!reading.ok) return { ...FAILED, error: reading.error };

  const { plan, links, problem } = reading;
  let changed = 0;
  for (const change of plan.changed)
    if (await applyChange(work, change)) changed += 1;
  if (!isQuick)
    for (const entry of plan.incomplete.slice(0, RETRIES_PER_SYNC))
      await complete(work, entry);

  const added = integration.imported
    ? await bringIn(
        work,
        plan.created.filter(({ title }) => title.isSuggested),
        links,
      )
    : 0;

  if (problem) return reportProblem(store, service, problem);
  if (!isQuick)
    await changeIntegration(store, service, {
      lastSyncAt: new Date().toISOString(),
      needsReconnect: false,
      staleNotified: false,
    });
  return { ok: true, added, changed };
};

const synchronizing = new Map<
  ServiceId,
  { isQuick: boolean; outcome: Promise<SyncOutcome> }
>();

/** Brings what changed in a service. Whoever asks while it runs gets the answer of that one, unless it is only a quick look. */
export function syncService(
  store: AppStoreApi,
  service: ServiceId,
  { isQuick = false } = {},
): Promise<SyncOutcome> {
  const current = synchronizing.get(service);
  if (current && (isQuick || !current.isQuick)) return current.outcome;

  const { changeService } = store.getState();
  const outcome = alone(service, () =>
    asWhole(async () => {
      if (!isQuick)
        changeService(service, {
          activity: { status: "syncing" },
          error: null,
        });
      try {
        return await runSync(store, service, isQuick);
      } catch (error) {
        console.error(`Sync of ${service} failed:`, error);
        return FAILED;
      } finally {
        if (!isQuick) changeService(service, { activity: { status: "idle" } });
      }
    }),
  ).finally(() => {
    if (synchronizing.get(service)?.outcome === outcome)
      synchronizing.delete(service);
  });
  synchronizing.set(service, { isQuick, outcome });
  return outcome;
}

/** Reads the service and shows what would come in, for the person to choose. Changes nothing. */
export const previewImport = (
  store: AppStoreApi,
  service: ServiceId,
): Promise<SyncOutcome> =>
  alone(service, async () => {
    const integration = integrationOf(store, service);
    if (!integration) return FAILED;
    const { changeService, setImportPreview } = store.getState();
    changeService(service, { activity: { status: "reading" }, error: null });
    try {
      const work = { store, connector: connectorOf(service) };
      const reading = await readService(work, integration, false);
      if (!reading.ok) return { ...FAILED, error: reading.error };
      if (reading.problem)
        return await reportProblem(store, service, reading.problem);
      setImportPreview({ service, titles: reading.plan.created });
      return { ok: true, added: 0, changed: 0 };
    } catch (error) {
      console.error(`Preview of ${service} failed:`, error);
      return FAILED;
    } finally {
      changeService(service, { activity: { status: "idle" } });
    }
  });

export type ImportOutcome =
  { ok: true; added: number; failed: number } | { ok: false; error: Message };

/** Backs up, brings in the chosen titles and remembers the suggested ones left out. From here on, the rest is automatic. */
export const importChosen = (
  store: AppStoreApi,
  service: ServiceId,
  titles: NewTitle[],
  chosenIds: ReadonlySet<string>,
): Promise<ImportOutcome> =>
  alone(service, () =>
    asWhole(async () => {
      const work = { store, connector: connectorOf(service) };
      const { changeService } = store.getState();
      const isChosen = ({ title }: NewTitle) => chosenIds.has(title.externalId);
      const chosen = titles.filter(isChosen);
      const total = chosen.length;
      const show = (done: number) =>
        changeService(service, {
          activity: { status: "importing", done, total },
          error: null,
        });
      show(0);
      try {
        const backup = await inOrder(createBackup);
        if ("error" in backup) return { ok: false, error: backup.error };
        const stored = await getLinks(service);
        if ("error" in stored) return { ok: false, error: stored.error };

        for (const entry of titles)
          if (!isChosen(entry) && entry.title.isSuggested)
            await linkTo(work, entry, null);
        const added = await bringIn(work, chosen, stored.payload, show);
        await changeIntegration(store, service, {
          imported: true,
          lastSyncAt: new Date().toISOString(),
        });
        return { ok: true, added, failed: total - added };
      } finally {
        changeService(service, { activity: { status: "idle" } });
      }
    }),
  );
