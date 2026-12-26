// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBackup } from "@/core/controllers/backup";
import { getLinks } from "@/core/controllers/integrations";
import { getItems } from "@/core/controllers/items";
import { getMonthMinutes } from "@/core/controllers/progress";
import type { IItem, IMediaItem } from "@/core/models/items";
import { createMemoryDatabase } from "@/core/services/database/testing/memoryDatabase";
import type { Connector } from "@/modules/integrations/integrations.types";
import {
  changeIntegration,
  connectService,
  disconnectService,
  forgetLinks,
  importChosen,
  loadIntegrations,
  previewImport,
  syncService,
} from "@/modules/integrations/services";
import { createFakeConnector } from "@/modules/integrations/testing/fakeConnector";
import type { FakeTitle } from "@/modules/integrations/testing/fakeConnector";
import { createBlankItem } from "@/modules/library/rules";
import {
  addItem,
  changeItem,
  deleteLibraryItem,
} from "@/modules/library/services";
import { createAppStore } from "@/modules/shell/store/appSlice/appSlice";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";

const state = vi.hoisted(() => ({
  database: {} as object,
  connector: {} as unknown,
}));

vi.mock("@/core/services/database", () => ({
  getDatabase: async () => state.database,
}));
vi.mock("@/core/controllers/backup", () => ({ createBackup: vi.fn() }));
vi.mock("@/modules/integrations/connectors", () => ({
  connectorOf: () => state.connector,
  CONNECTORS: [],
}));

const HOUR = 60 * 60_000;

let store: AppStoreApi;
let fake: ReturnType<typeof createFakeConnector>;

const payloadOf = async <T>(
  result: Promise<{ payload: T } | { error: unknown }>,
) => {
  const answer = await result;
  if ("error" in answer) throw new Error("The controller failed");
  return answer.payload;
};
const storedItems = () => payloadOf(getItems());
const storedLinks = () => payloadOf(getLinks("stremio"));
const library = () => store.getState().items.data as IMediaItem[];
const titled = (title: string) =>
  library().find((item) => item.title === title)!;
const integration = () =>
  store.getState().integrations.services.stremio.integration!;
const sync = () => syncService(store, "stremio");
const preview = async () => {
  await previewImport(store, "stremio");
  return store.getState().integrations.preview!.titles;
};
const bringAll = async () => {
  const titles = await preview();
  return importChosen(
    store,
    "stremio",
    titles,
    new Set(titles.map(({ title }) => title.externalId)),
  );
};
const show = (...titles: FakeTitle[]) => void (fake.service.titles = titles);
const edit = (title: string, change: Partial<IMediaItem>) =>
  changeItem({
    id: titled(title).id!,
    change: (item) => ({ ...item, ...change }) as IItem,
    upsertItem: store.getState().upsertItem,
  });
const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * HOUR).toISOString();

beforeEach(async () => {
  vi.mocked(createBackup).mockResolvedValue({ message: "", payload: "path" });
  state.database = createMemoryDatabase();
  fake = createFakeConnector();
  state.connector = fake.connector;
  store = createAppStore();
  store.getState().setItems([]);
  show(
    { id: "1", name: "Dark", value: 3 },
    { id: "2", name: "Lost", value: 0 },
  );
  await connectService(store, "stremio");
});

describe("first import", () => {
  it("changes nothing before the person chooses", async () => {
    const titles = await preview();
    await sync();

    expect(titles.map(({ title }) => title.name)).toEqual(["Dark", "Lost"]);
    expect(await storedItems()).toEqual([]);
  });

  it("backs up and brings in what was chosen, with its progress", async () => {
    const titles = await preview();
    await importChosen(store, "stremio", titles, new Set(["1"]));

    expect(createBackup).toHaveBeenCalledTimes(1);
    expect(library()).toHaveLength(1);
    expect(titled("Dark")).toMatchObject({ value: 3, total: 10 });
  });

  it("brings nothing in when the backup fails", async () => {
    vi.mocked(createBackup).mockResolvedValue({
      error: untranslated("No room"),
    });

    expect(await bringAll()).toMatchObject({ ok: false });
    expect(await storedItems()).toEqual([]);
    expect(integration().imported).toBe(false);
  });

  it("does not count the past in the hours of the month", async () => {
    await bringAll();

    expect(await getMonthMinutes()).toMatchObject({ payload: 0 });
  });

  it("links a title the library already has, keeping what the person wrote", async () => {
    await addItem({
      item: Object.assign(createBlankItem("media"), {
        title: "dark",
        notes: "mine",
        value: 7,
        total: 10,
      }),
      upsertItem: store.getState().upsertItem,
    });

    const [first] = await preview();
    await bringAll();

    expect(first.match?.title).toBe("dark");
    expect(library()).toHaveLength(2);
    expect(titled("dark")).toMatchObject({ notes: "mine", value: 7 });
  });
});

describe("sync after the first import", () => {
  beforeEach(bringAll);

  it("does not duplicate anything when it runs again, nor when the person imports again", async () => {
    await sync();
    await sync();
    expect(await preview()).toEqual([]);
    await bringAll();

    expect(await storedItems()).toHaveLength(2);
  });

  it("follows the service when it changes and records the minutes", async () => {
    show({ id: "1", name: "Dark", value: 5 });

    expect(await sync()).toEqual({ ok: true, added: 0, changed: 1 });
    expect(titled("Dark").value).toBe(5);
    expect(await getMonthMinutes()).toMatchObject({ payload: 60 });
  });

  it("records no more minutes than what fits between the two looks", async () => {
    fake.connector.minutesBetween = () => 20;
    show({ id: "1", name: "Dark", value: 9 });

    await sync();

    expect(titled("Dark").value).toBe(9);
    expect(await getMonthMinutes()).toMatchObject({ payload: 20 });
  });

  it("does not take time back when the service goes back", async () => {
    show({ id: "1", name: "Dark", value: 1 });

    await sync();

    expect(titled("Dark").value).toBe(1);
    expect(await getMonthMinutes()).toMatchObject({ payload: 0 });
  });

  it("does not undo a change made in Vee", async () => {
    await edit("Dark", { value: 8, title: "Dark (2017)", rating: 5 });

    await sync();

    expect(titled("Dark (2017)")).toMatchObject({ value: 8, rating: 5 });
  });

  it("does not bring back an item deleted from Vee", async () => {
    await deleteLibraryItem({
      id: titled("Dark").id!,
      removeItem: store.getState().removeItem,
    });
    show({ id: "1", name: "Dark", value: 6 });

    await sync();

    expect(library().map(({ title }) => title)).toEqual(["Lost"]);
  });

  it("keeps an item that left the service", async () => {
    show();

    await sync();

    expect(await storedItems()).toHaveLength(2);
  });

  it("brings in new titles, except the ones that need to be chosen", async () => {
    show(
      { id: "3", name: "Severance", value: 1 },
      { id: "4", name: "Trailer", value: 0, isSuggested: false },
    );

    await sync();

    expect(titled("Severance")).toBeDefined();
    expect(titled("Trailer")).toBeUndefined();
  });

  it("stops asking about a title nobody can describe only when somebody does", async () => {
    show({ id: "1", name: "Dark", value: 5, details: null });
    await sync();
    expect(titled("Dark").value).toBe(3);

    show({ id: "1", name: "Dark", value: 5 });
    await sync();
    expect(titled("Dark").value).toBe(5);
  });
});

describe("titles left out or half described", () => {
  it("does not bring in a title the person left out", async () => {
    const titles = await preview();
    await importChosen(store, "stremio", titles, new Set(["2"]));

    show({ id: "1", name: "Dark", value: 9 });
    await sync();

    expect(titled("Dark")).toBeUndefined();
    expect(await preview()).toEqual([]);
  });

  it("replaces what came from a fallback later, but not what the person changed", async () => {
    show({
      id: "1",
      name: "Dark",
      value: 3,
      details: { title: "Dark (en)", summary: "English", isComplete: false },
    });
    await bringAll();
    await edit("Dark (en)", { synopsis: "Mine" });

    show({
      id: "1",
      name: "Dark",
      value: 3,
      details: { title: "Escuro", summary: "Português" },
    });
    await sync();
    await edit("Escuro", { title: "Outro" });
    await sync();

    expect(library()).toHaveLength(1);
    expect(library()[0]).toMatchObject({ title: "Outro", synopsis: "Mine" });
    expect((await storedLinks())[0].written).toBe("");
  });

  it("creates a title nobody could describe and fills it in later", async () => {
    show({ id: "1", name: "Dark", value: 3, details: null });
    await bringAll();
    expect(titled("Dark").value).toBe(0);

    show({ id: "1", name: "Dark", value: 3 });
    await sync();

    expect(titled("Dark")).toMatchObject({ value: 3, total: 10 });
    expect(await getMonthMinutes()).toMatchObject({ payload: 0 });
  });
});

describe("trouble", () => {
  beforeEach(bringAll);

  it("tells once that the access expired, until it works again", async () => {
    fake.service.problem = "expired";
    expect(await sync()).toMatchObject({ problem: "expired", isNews: true });
    expect(await sync()).toMatchObject({ problem: "expired", isNews: false });
    expect(integration().needsReconnect).toBe(true);

    fake.service.problem = undefined;
    await sync();
    expect(integration().needsReconnect).toBe(false);
  });

  it("tells once that the data is old, and stays quiet about a short failure", async () => {
    fake.service.problem = "offline";
    expect(await sync()).toMatchObject({ problem: "offline", isNews: false });

    await changeIntegration(store, "stremio", { lastSyncAt: hoursAgo(25) });
    expect(await sync()).toMatchObject({ isNews: true });
    expect(await sync()).toMatchObject({ isNews: false });

    fake.service.problem = undefined;
    await sync();
    expect(integration().staleNotified).toBe(false);
  });

  it("turns a crash into a failed sync and lets the next one run", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { read } = fake.connector;
    fake.connector.read = async () => {
      throw new Error("bad answer");
    };
    expect(await sync()).toMatchObject({ ok: false, problem: "failed" });

    fake.connector.read = read;
    expect(await sync()).toMatchObject({ ok: true });
  });
});

describe("connection", () => {
  it("keeps the links of the same account and starts over with another", async () => {
    await bringAll();
    await connectService(store, "stremio");
    expect(integration().imported).toBe(true);
    expect(await storedLinks()).toHaveLength(2);

    fake.service.account = { ...fake.service.account, accountId: "b2" };
    await connectService(store, "stremio");
    expect(integration()).toMatchObject({ accountId: "b2", imported: false });
    expect(await storedLinks()).toEqual([]);
  });

  it("forgets the service and its links when disconnected, and keeps the items", async () => {
    await bringAll();
    expect(await disconnectService(store, "stremio")).toBe(true);

    expect(await storedLinks()).toEqual([]);
    expect(await storedItems()).toHaveLength(2);
    const reopened = createAppStore();
    await loadIntegrations(reopened);
    expect(
      reopened.getState().integrations.services.stremio.integration,
    ).toBeNull();
  });

  it("stays connected when the access could not be deleted", async () => {
    fake.connector.disconnect = async () => false;

    expect(await disconnectService(store, "stremio")).toBe(false);
    expect(integration()).not.toBeNull();
  });

  it("gives up without an error when the person cancels", async () => {
    await disconnectService(store, "stremio");
    const connect = vi.fn<Connector["connect"]>(
      (signal) =>
        new Promise((resolve) =>
          signal.addEventListener("abort", () =>
            resolve({ ok: false, error: null }),
          ),
        ),
    );
    fake.connector.connect = connect;

    const first = connectService(store, "stremio");
    const second = connectService(store, "stremio");
    expect(await first).toBe(false);
    expect(store.getState().integrations.services.stremio.activity.status).toBe(
      "connecting",
    );
    connect.mock.calls[1][0].dispatchEvent(new Event("abort"));
    expect(await second).toBe(false);
    expect(store.getState().integrations.services.stremio).toMatchObject({
      integration: null,
      activity: { status: "idle" },
      error: null,
    });
  });

  it("asks what comes in again after the library is emptied", async () => {
    await bringAll();
    await forgetLinks(store);

    expect(integration().imported).toBe(false);
    expect(await storedLinks()).toEqual([]);
  });
});
