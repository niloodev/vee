import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { ShellPage } from "./ShellPage";

function Controls() {
  const { setItems, setItemsStatus } = useApp();
  return (
    <>
      <button onClick={() => setItems([])}>load</button>
      <button onClick={() => setItemsStatus("error")}>fail</button>
    </>
  );
}

const renderPage = async (action: string) => {
  render(
    <AppStoreProvider>
      <Controls />
      <ShellPage />
    </AppStoreProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: action }));
};

describe("ShellPage", () => {
  it("shows an error instead of an empty library when the items fail to load", async () => {
    await renderPage("fail");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load the items",
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
    expect(screen.queryByText("No titles")).not.toBeInTheDocument();
  });

  it("shows the library when the items load", async () => {
    await renderPage("load");

    expect(screen.getByText("No titles")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("marks the current tab for assistive technology", async () => {
    await renderPage("load");
    const backlog = screen.getByRole("button", { name: /Backlog/ });
    expect(backlog).not.toHaveAttribute("aria-current");

    await userEvent.click(backlog);

    expect(backlog).toHaveAttribute("aria-current", "page");
  });
});
