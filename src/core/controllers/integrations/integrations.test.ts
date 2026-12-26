import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/integrations";

import {
  clearLinks,
  deleteIntegration,
  getIntegrations,
  getLinks,
  integrationErrors,
  saveIntegration,
  saveLink,
} from ".";

vi.mock("@/core/models/integrations", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  clearLinks: vi.fn(),
  deleteIntegration: vi.fn(),
  getIntegrations: vi.fn(),
  getLinks: vi.fn(),
  saveIntegration: vi.fn(),
  saveLink: vi.fn(),
}));

const integration = models.integrationSchema.parse({ service: "steam" });
const link = models.linkSchema.parse({
  service: "steam",
  externalId: "400",
  itemUid: "uid",
});

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("integrations controller", () => {
  it("saves what is valid", async () => {
    vi.mocked(models.saveIntegration).mockResolvedValue(integration);
    vi.mocked(models.saveLink).mockResolvedValue(link);

    expect(await saveIntegration(integration)).toMatchObject({
      payload: integration,
    });
    expect(await saveLink(link)).toMatchObject({ payload: link });
  });

  it("refuses invalid data before it reaches the database", async () => {
    vi.mocked(models.saveIntegration).mockReset();
    vi.mocked(models.saveLink).mockReset();

    expect(
      await saveIntegration({ ...integration, lastSyncAt: "yesterday" }),
    ).toEqual({ error: integrationErrors.notValid });
    expect(await saveLink({ ...link, externalId: "" })).toEqual({
      error: integrationErrors.notValid,
    });
    expect(models.saveIntegration).not.toHaveBeenCalled();
    expect(models.saveLink).not.toHaveBeenCalled();
  });

  it("turns a failure of the database into an error of the catalog", async () => {
    const failure = new Error("locked");
    for (const model of [
      models.getIntegrations,
      models.saveIntegration,
      models.deleteIntegration,
      models.getLinks,
      models.saveLink,
      models.clearLinks,
    ])
      vi.mocked(model as () => Promise<unknown>).mockRejectedValue(failure);

    const { notLoaded, notSaved } = integrationErrors;
    expect(await getIntegrations()).toEqual({ error: notLoaded });
    expect(await getLinks("steam")).toEqual({ error: notLoaded });
    expect(await saveIntegration(integration)).toEqual({ error: notSaved });
    expect(await saveLink(link)).toEqual({ error: notSaved });
    expect(await deleteIntegration("steam")).toEqual({ error: notSaved });
    expect(await clearLinks()).toEqual({ error: notSaved });
  });
});
