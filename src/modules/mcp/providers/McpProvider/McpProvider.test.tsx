import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { mcpErrors, startServer, stopServer } from "@/core/controllers/mcp";
import { accountSchema } from "@/core/models/account";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { McpProvider } from "./McpProvider";

vi.mock("@/core/controllers/mcp", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  startServer: vi.fn(),
  stopServer: vi.fn(),
}));

const account = accountSchema.parse({ username: "ez", displayName: "Ez" });

function Controls() {
  const { mcp, setAccount, setItems } = useApp();
  const save = (mcpEnabled: boolean, mcpKey: string) => () =>
    setAccount({ ...account, mcpEnabled, mcpKey });
  return (
    <>
      <output>{mcp.status}</output>
      <button onClick={() => setItems([])}>load</button>
      <button onClick={save(true, "one")}>enable</button>
      <button onClick={save(true, "two")}>new key</button>
      <button onClick={save(false, "two")}>disable</button>
    </>
  );
}

const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));
const status = (name: string) =>
  waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(name));

beforeEach(() => {
  const done = { message: "", payload: null };
  vi.mocked(startServer).mockReset().mockResolvedValue(done);
  vi.mocked(stopServer).mockReset().mockResolvedValue(done);
  render(
    <AppStoreProvider>
      <McpProvider>
        <Controls />
      </McpProvider>
    </AppStoreProvider>,
  );
});

describe("McpProvider", () => {
  it("stays off until it is enabled and the library is loaded", async () => {
    await click("enable");
    expect(startServer).not.toHaveBeenCalled();

    await click("load");
    await status("running");
    expect(startServer).toHaveBeenCalledWith(
      "one",
      expect.arrayContaining([
        expect.objectContaining({ name: "search_library" }),
      ]),
      expect.any(Function),
    );
  });

  it("restarts with a new key and stops when disabled", async () => {
    await click("load");
    await click("enable");
    await status("running");

    await click("new key");
    await waitFor(() =>
      expect(startServer).toHaveBeenLastCalledWith(
        "two",
        expect.anything(),
        expect.anything(),
      ),
    );
    expect(stopServer).toHaveBeenCalledTimes(1);
    await status("running");

    await click("disable");
    await status("off");
  });

  it("shows why it did not start", async () => {
    vi.mocked(startServer).mockResolvedValue({ error: mcpErrors.portInUse });

    await click("load");
    await click("enable");

    await status("error");
  });
});
