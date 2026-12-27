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
  cancelConnection,
  changeIntegration,
  connectService,
  disconnectService,
  emptyLibrary,
  importChosen,
  loadIntegrations,
  previewImport,
  stopImport,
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

  it("does not duplicate a title that a sync brought in while the person was choosing", async () => {
    show({ id: "3", name: "Severance", value: 1 });
    const titles = await preview();
    await sync();
    const outcome = await importChosen(
      store,
      "stremio",
      titles,
      new Set(["3"]),
    );

    expect(outcome).toEqual({ ok: true, added: 0, failed: 0 });
    expect(await storedItems()).toHaveLength(3);
  });

  it("does not count the episodes from before the length was known", async () => {
    await edit("Dark", { epDuration: 0 });
    const { change } = fake.connector;
    fake.connector.change = (item, options) =>
      Object.assign(change(item, options), { epDuration: 45 });
    fake.connector.minutesBetween = () => 10_000;
    show({ id: "1", name: "Dark", value: 4 });

    await sync();

    expect(await getMonthMinutes()).toMatchObject({ payload: 45 });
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
    show({ id: "1", name: "Dark", value: 5 });
    await sync();
    show({ id: "1", name: "Dark", value: 1 });

    await sync();

    expect(titled("Dark").value).toBe(1);
    expect(await getMonthMinutes()).toMatchObject({ payload: 60 });
  });

  it("does not undo a change made in Vee", async () => {
    await edit("Dark", { value: 8, title: "Dark (2017)", rating: 5 });

    await sync();

    expect(titled("Dark (2017)")).toMatchObject({ value: 8, rating: 5 });
  });

  it("leaves what the person put alone, sync after sync", async () => {
    const mine = {
      cover: "data:image/webp;base64,AAAA",
      banner: "data:image/webp;base64,BBBB",
      synopsis: "Mine",
      genres: ["Mine"],
    };
    await edit("Dark", mine);
    const service = { cover: "data:image/webp;base64,CCCC", summary: "Other" };

    for (const value of [4, 5]) {
      show({ id: "1", name: "Dark", value, details: service });
      await sync();
    }

    expect(titled("Dark")).toMatchObject({ ...mine, value: 5 });
    expect((await storedLinks())[0].total).toBe(10);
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

    const again = await preview();
    expect(again).toMatchObject([
      { isChosen: false, isLeftOut: true, title: { name: "Dark" } },
    ]);
    await importChosen(store, "stremio", again, new Set(["1"]));
    expect(titled("Dark").value).toBe(9);
    expect(await preview()).toEqual([]);
  });

  it("takes turns between the titles that wait for better details", async () => {
    const waiting = Array.from({ length: 12 }, (_, index) => ({
      id: String(index),
      name: `Title ${index}`,
      value: 0,
      details: { isComplete: false },
    }));
    show(...waiting);
    await bringAll();
    const details = vi.spyOn(fake.connector, "details");

    await sync();
    await sync();

    const asked = new Set(
      details.mock.calls.map(([title]) => title.externalId),
    );
    expect(asked.size).toBe(12);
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

  it("still waits for the right words after a fallback filled the gap", async () => {
    const { change } = fake.connector;
    fake.connector.change = (item, options) => ({
      ...change(item, options),
      ...(item.domain === "media" && {
        synopsis: item.synopsis || options.details.summary,
      }),
    });
    const dark = { id: "1", name: "Dark", value: 3 };
    show({ ...dark, details: null });
    await bringAll();

    show({ ...dark, details: { summary: "English", isComplete: false } });
    await sync();
    expect(titled("Dark").synopsis).toBe("English");

    show({ ...dark, details: { summary: "Português" } });
    await sync();
    expect(titled("Dark").synopsis).toBe("Português");
  });

  it("improves only what it filled in an item that was already there", async () => {
    const { change } = fake.connector;
    fake.connector.change = (item, options) => ({
      ...change(item, options),
      ...(item.domain === "media" && {
        synopsis: item.synopsis || options.details.summary,
      }),
    });
    await addItem({
      item: Object.assign(createBlankItem("media"), {
        title: "dark",
        genres: ["Mine"],
      }),
      upsertItem: store.getState().upsertItem,
    });
    const dark = { id: "1", name: "Dark", value: 3 };
    show({ ...dark, details: { summary: "English", isComplete: false } });
    await bringAll();

    show({
      ...dark,
      details: {
        summary: "Português",
        genres: ["Drama"],
        cover: "data:image/webp;base64,AAAA",
      },
    });
    await sync();

    expect(library()).toMatchObject([
      {
        title: "dark",
        genres: ["Mine"],
        synopsis: "Português",
        cover: "data:image/webp;base64,AAAA",
      },
    ]);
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

  it("says so when the library cannot be written, and does not look up to date", async () => {
    const { lastSyncAt } = integration();
    const { database } = state as { database: { execute: unknown } };
    const execute = database.execute as (
      sql: string,
      values: unknown[],
    ) => Promise<unknown>;
    database.execute = (sql: string, values: unknown[]) =>
      sql.includes("items")
        ? Promise.reject(new Error("locked"))
        : execute(sql, values);
    vi.spyOn(console, "error").mockImplementation(() => {});
    show({ id: "1", name: "Dark", value: 5 });

    const outcome = await sync();

    expect(outcome).toMatchObject({ ok: false, problem: "failed" });
    expect(outcome).toHaveProperty("error.en");
    expect(integration().lastSyncAt).toBe(lastSyncAt);
  });

  it("does not count a title that ended up the same", async () => {
    fake.connector.change = (item) => item;
    show({ id: "1", name: "Dark", value: 9 });

    expect(await sync()).toMatchObject({ ok: true, changed: 0 });
    expect(await sync()).toMatchObject({ ok: true, changed: 0 });
  });

  it("goes on with the others when one title breaks", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { details } = fake.connector;
    fake.connector.details = async (title, options) => {
      if (title.externalId === "1") throw new Error("odd title");
      return details(title, options);
    };
    show(
      { id: "1", name: "Dark", value: 5 },
      { id: "2", name: "Lost", value: 2 },
    );

    expect(await sync()).toMatchObject({ ok: true, changed: 1 });
    expect(titled("Lost").value).toBe(2);
  });

  it("does not show a problem seen by a quick look as news already told", async () => {
    fake.service.problem = "expired";
    await syncService(store, "stremio", { isQuick: true });

    expect(await sync()).toMatchObject({ problem: "expired", isNews: true });
  });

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

  it("does not ask again when only the way in changes", async () => {
    fake.service.account = { ...fake.service.account, access: "key" };
    await connectService(store, "stremio");
    await bringAll();
    fake.service.account = { ...fake.service.account, access: "login" };
    await connectService(store, "stremio", { isFull: true });

    expect(integration()).toMatchObject({ access: "login", imported: true });
  });

  it("asks again what comes in when the account starts to show more", async () => {
    await bringAll();
    fake.service.account = { ...fake.service.account, access: "login" };
    await connectService(store, "stremio", { isFull: true });

    expect(integration()).toMatchObject({ access: "login", imported: false });
    expect(await storedLinks()).toHaveLength(2);
  });

  it("asks for the same kind of access when connecting again", async () => {
    fake.service.account = { ...fake.service.account, access: "login" };
    await connectService(store, "stremio");
    const connect = vi.spyOn(fake.connector, "connect");
    await connectService(store, "stremio");

    expect(connect.mock.calls[0][1]).toMatchObject({ isFull: true });
  });

  it("does not show in the preview what has no name", async () => {
    const titles = await preview();
    await importChosen(store, "stremio", titles, new Set(["1"]));
    const { read } = fake.connector;
    fake.connector.read = async (options) => {
      const reading = await read(options);
      return {
        titles: reading.titles.map((title) => ({ ...title, isNameless: true })),
      };
    };

    expect(await preview()).toEqual([]);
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
    await vi.waitFor(() => expect(connect).toHaveBeenCalledTimes(1));
    const second = connectService(store, "stremio");
    expect(await first).toBe(false);
    await vi.waitFor(() => expect(connect).toHaveBeenCalledTimes(2));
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

  it("deletes the access of a confirmation that came after the person cancelled", async () => {
    await disconnectService(store, "stremio");
    let confirm = () => {};
    fake.connector.connect = () =>
      new Promise((resolve) => {
        confirm = () => resolve({ ok: true, account: fake.service.account });
      });
    const disconnect = vi.spyOn(fake.connector, "disconnect");

    const connection = connectService(store, "stremio");
    await vi.waitFor(() => expect(confirm.toString()).toContain("resolve"));
    cancelConnection("stremio");
    confirm();

    expect(await connection).toBe(false);
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(
      store.getState().integrations.services.stremio.integration,
    ).toBeNull();
  });

  it("waits for a disconnection to end before connecting again", async () => {
    const order: string[] = [];
    let release = () => {};
    fake.connector.disconnect = () =>
      new Promise((resolve) => {
        release = () => {
          order.push("disconnected");
          resolve(true);
        };
      });
    fake.connector.connect = async () => {
      order.push("connected");
      return { ok: true, account: fake.service.account };
    };

    const leaving = disconnectService(store, "stremio");
    const connection = connectService(store, "stremio");
    await vi.waitFor(() => expect(release.toString()).toContain("push"));
    release();

    expect(await leaving).toBe(true);
    expect(await connection).toBe(true);
    expect(order).toEqual(["disconnected", "connected"]);
  });

  it("asks what comes in again after the library is emptied", async () => {
    await bringAll();
    expect(await emptyLibrary(store)).toEqual({ ok: true });

    expect(await storedItems()).toEqual([]);
    expect(integration().imported).toBe(false);
    expect(await storedLinks()).toEqual([]);
  });

  it("does not sync with the old access while the person connects again", async () => {
    await bringAll();
    let confirm = () => {};
    fake.connector.connect = () =>
      new Promise((resolve) => {
        confirm = () => resolve({ ok: true, account: fake.service.account });
      });
    const read = vi.spyOn(fake.connector, "read");
    const connection = connectService(store, "stremio");

    expect(await sync()).toMatchObject({ ok: false, problem: "cancelled" });
    expect(read).not.toHaveBeenCalled();
    expect(store.getState().integrations.services.stremio.activity.status).toBe(
      "connecting",
    );

    confirm();
    expect(await connection).toBe(true);
    expect(await sync()).toMatchObject({ ok: true });
  });

  it("shows an error when connecting breaks, instead of waiting forever", async () => {
    await disconnectService(store, "stremio");
    vi.spyOn(console, "error").mockImplementation(() => {});
    fake.connector.connect = async () => {
      throw new Error("broken");
    };

    expect(await connectService(store, "stremio")).toBe(false);
    const { activity, error } = store.getState().integrations.services.stremio;
    expect(activity.status).toBe("idle");
    expect(error).not.toBeNull();
  });
});

describe("changes of mind in the middle of the work", () => {
  /** Holds the details until the test lets them go. */
  const holdDetails = () => {
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { details } = fake.connector;
    let asked = () => {};
    const wasAsked = new Promise<void>((resolve) => (asked = resolve));
    fake.connector.details = async (...args) => {
      asked();
      await gate;
      return details(...args);
    };
    return { release: () => release(), wasAsked };
  };

  it("brings nothing into a library emptied during an import", async () => {
    const { release, wasAsked } = holdDetails();
    const importing = bringAll();
    await wasAsked;
    const emptying = emptyLibrary(store);
    release();

    expect(await importing).toEqual({ ok: false, error: null });
    expect(await emptying).toEqual({ ok: true });
    expect(await storedItems()).toEqual([]);
    expect(await storedLinks()).toEqual([]);
    expect(integration().imported).toBe(false);
    expect(store.getState().integrations.services.stremio.activity.status).toBe(
      "idle",
    );
  });

  it("keeps what came in when the person stops, and lets them choose the rest", async () => {
    show(
      ...Array.from({ length: 6 }, (_, index) => ({
        id: String(index),
        name: `Title ${index}`,
        value: 0,
      })),
    );
    const titles = await preview();
    const { details } = fake.connector;
    fake.connector.details = async (title, options) => {
      if (title.externalId === "5") void stopImport(store, "stremio");
      return details(title, options);
    };

    expect(
      await importChosen(
        store,
        "stremio",
        titles,
        new Set(titles.map(({ title }) => title.externalId)),
      ),
    ).toEqual({ ok: false, error: null });

    expect(library()).toHaveLength(4);
    expect(integration().imported).toBe(false);
    expect(await preview()).toHaveLength(2);
  });

  it("leaves no links behind when disconnected during an import", async () => {
    const { release, wasAsked } = holdDetails();
    const importing = bringAll();
    await wasAsked;
    const leaving = disconnectService(store, "stremio");
    release();

    expect(await importing).toEqual({ ok: false, error: null });
    expect(await leaving).toBe(true);
    expect(await storedLinks()).toEqual([]);
    expect(await storedItems()).toEqual([]);
  });

  it("does not open the preview of a service disconnected while it was read", async () => {
    const { read } = fake.connector;
    let leaving: Promise<boolean> | undefined;
    fake.connector.read = async (options) => {
      leaving = disconnectService(store, "stremio");
      return read(options);
    };

    expect(await previewImport(store, "stremio")).toMatchObject({
      problem: "cancelled",
    });
    await leaving;
    expect(store.getState().integrations.preview).toBeNull();
  });

  it("looks once more when a file changes while a sync is running", async () => {
    await bringAll();
    const { release, wasAsked } = holdDetails();
    show({ id: "1", name: "Dark", value: 4 });
    const first = sync();
    await wasAsked;
    show({ id: "1", name: "Dark", value: 6 });
    void syncService(store, "stremio", { isQuick: true });
    release();
    await first;

    await vi.waitFor(() => expect(titled("Dark").value).toBe(6));
  });
});
