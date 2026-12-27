// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryDatabase } from "@/core/services/database/testing/memoryDatabase";

import {
  clearLinks,
  deleteIntegration,
  getIntegrations,
  getLinks,
  integrationSchema,
  linkSchema,
  saveIntegration,
  saveLink,
} from ".";

const state = vi.hoisted(() => ({ database: {} as object }));

vi.mock("@/core/services/database", () => ({
  getDatabase: async () => state.database,
}));

beforeEach(() => {
  state.database = createMemoryDatabase();
});

const stremio = integrationSchema.parse({
  service: "stremio",
  accountId: "a1",
  accountName: "Ana",
  autoSync: false,
  imported: true,
  lastSyncAt: "2026-12-26T10:00:00.000Z",
  needsReconnect: true,
  staleNotified: true,
});
const link = linkSchema.parse({
  service: "stremio",
  externalId: "tt1",
  itemUid: "item-1",
  seen: "{}",
  total: 10,
});

describe("integrations model on the real schema", () => {
  it("keeps every field of a service, and one row for each", async () => {
    await saveIntegration(integrationSchema.parse({ service: "stremio" }));
    await saveIntegration(stremio);
    await saveIntegration(
      integrationSchema.parse({ service: "steam", access: "login" }),
    );

    const saved = await getIntegrations();
    expect(saved).toHaveLength(2);
    expect(saved).toContainEqual(stremio);
  });

  it("keeps one link for each title, and lets it point to nothing", async () => {
    await saveLink(link);
    await saveLink({ ...link, itemUid: null, written: "x" });
    await saveLink({ ...link, service: "steam" });

    expect(await getLinks("stremio")).toEqual([
      { ...link, itemUid: null, written: "x" },
    ]);
  });

  it("forgets a service with its links, and only its own", async () => {
    await saveIntegration(stremio);
    await saveLink(link);
    await saveLink({ ...link, service: "steam" });

    await deleteIntegration("stremio");

    expect(await getIntegrations()).toEqual([]);
    expect(await getLinks("stremio")).toEqual([]);
    expect(await getLinks("steam")).toHaveLength(1);
  });

  it("asks what comes in again after the links are cleared", async () => {
    await saveIntegration(stremio);
    await saveLink(link);

    await clearLinks();

    expect(await getLinks("stremio")).toEqual([]);
    expect((await getIntegrations())[0]).toEqual({
      ...stremio,
      imported: false,
    });
  });
});
