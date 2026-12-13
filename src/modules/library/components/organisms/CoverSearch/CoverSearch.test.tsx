import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  coverErrors,
  fetchImage,
  searchCovers,
} from "@/core/controllers/covers";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";
import { readImage } from "@/shared/utils";

import { CoverSearch } from "./CoverSearch";

vi.mock("@/core/controllers/covers", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchImage: vi.fn(),
  searchCovers: vi.fn(),
}));
vi.mock("@/shared/utils", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readImage: vi.fn(),
}));

const candidate = {
  id: "1",
  title: "Alien",
  year: 1979,
  thumb: "thumb",
  image: "image",
};
const onPick = vi.fn();
const onClose = vi.fn();
const revoke = vi.fn();

const search = async () => {
  const view = render(
    <AppStoreProvider>
      <CoverSearch
        kind="film"
        title="Alien"
        onPick={onPick}
        onClose={onClose}
      />
    </AppStoreProvider>,
  );
  expect(searchCovers).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Search" }));
  return view;
};

beforeEach(() => {
  vi.stubGlobal(
    "URL",
    Object.assign(URL, {
      createObjectURL: () => "blob:preview",
      revokeObjectURL: revoke,
    }),
  );
  for (const mock of [onPick, onClose, revoke]) mock.mockReset();
  vi.mocked(searchCovers)
    .mockReset()
    .mockResolvedValue({ message: "", payload: [candidate] });
  vi.mocked(fetchImage)
    .mockReset()
    .mockResolvedValue({ message: "", payload: new Blob() });
  vi.mocked(readImage)
    .mockReset()
    .mockResolvedValue("data:image/webp;base64,A");
});

describe("CoverSearch", () => {
  it("searches only when asked and returns the picked cover", async () => {
    await search();
    await userEvent.click(
      await screen.findByRole("button", { name: "Alien (1979)" }),
    );

    expect(fetchImage).toHaveBeenLastCalledWith("image");
    expect(onPick).toHaveBeenCalledWith("data:image/webp;base64,A");
    expect(onClose).toHaveBeenCalled();
  });

  it("explains why the search failed", async () => {
    vi.mocked(searchCovers).mockResolvedValue({
      error: coverErrors.missingKey,
    });
    await search();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      coverErrors.missingKey.en,
    );
  });

  it("says when nothing was found", async () => {
    vi.mocked(searchCovers).mockResolvedValue({ message: "", payload: [] });
    await search();

    expect(await screen.findByText("No covers")).toBeInTheDocument();
  });

  it("keeps the search open when the cover is not an image", async () => {
    vi.mocked(readImage).mockRejectedValue(new Error("decode"));
    await search();
    await userEvent.click(
      await screen.findByRole("button", { name: "Alien (1979)" }),
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onPick).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("frees the thumbnails when it closes", async () => {
    const view = await search();
    await screen.findByRole("button", { name: "Alien (1979)" });

    view.unmount();

    expect(revoke).toHaveBeenCalledWith("blob:preview");
  });
});
