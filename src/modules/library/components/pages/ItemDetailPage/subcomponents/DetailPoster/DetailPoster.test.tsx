import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";

import { DetailPoster } from "./DetailPoster";

const COVER = "data:image/png;base64,AAAA";

const renderPoster = (onPatch = vi.fn()) =>
  render(
    <AppStoreProvider>
      <DetailPoster
        item={{ ...itemsSeed[0], cover: COVER }}
        color="#4ee98a"
        onPatch={onPatch}
      />
    </AppStoreProvider>,
  );

describe("DetailPoster", () => {
  it("changes the cover in a dialog with the image picker", async () => {
    const onPatch = vi.fn();
    renderPoster(onPatch);

    await userEvent.click(screen.getByRole("button", { name: "Change cover" }));
    const dialog = screen.getByRole("dialog", { name: "Change cover" });
    await userEvent.click(
      within(dialog).getByRole("button", { name: /Remove/ }),
    );

    expect(onPatch).toHaveBeenCalledWith({ cover: "" });
  });
});
