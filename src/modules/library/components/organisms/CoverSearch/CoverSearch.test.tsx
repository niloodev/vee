import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  coverErrors,
  fetchImage,
  openImageSearch,
  searchCovers,
} from "@/core/controllers/covers";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";
import { BANNER_LIMITS, readImage } from "@/shared/utils";

import { CoverSearch } from "./CoverSearch";
import type { CoverSearchProps } from "./CoverSearch.types";

vi.mock("@/core/controllers/covers", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchImage: vi.fn(),
  openImageSearch: vi.fn(),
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

const open = (props: Partial<CoverSearchProps> = {}) =>
  render(
    <AppStoreProvider>
      <CoverSearch
        kind="series"
        shape="cover"
        title="Alien"
        onPick={onPick}
        onClose={onClose}
        {...props}
      />
    </AppStoreProvider>,
  );
const search = async () => {
  const view = open();
  expect(searchCovers).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Search" }));
  return view;
};
const paste = (files: File[], text = "") =>
  fireEvent.paste(screen.getByRole("button", { name: "Search on Google" }), {
    clipboardData: { files, getData: () => text },
  });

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
    .mockResolvedValue({ message: "", payload: { candidates: [candidate] } });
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

  it("searches wide covers and cuts the picked one to the wide size", async () => {
    open({ kind: "game", shape: "banner" });
    expect(
      screen.getByRole("dialog", { name: "Search wide covers" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await userEvent.click(
      await screen.findByRole("button", { name: "Alien (1979)" }),
    );

    expect(readImage).toHaveBeenLastCalledWith(
      expect.anything(),
      BANNER_LIMITS,
    );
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
    vi.mocked(searchCovers).mockResolvedValue({
      message: "",
      payload: { candidates: [] },
    });
    await search();

    expect(await screen.findByText("Nothing found")).toBeInTheDocument();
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

  it("uses the small image when the source has no large one", async () => {
    vi.mocked(fetchImage).mockImplementation(async (url) =>
      url === "image"
        ? { error: coverErrors.imageNotLoaded }
        : { message: "", payload: new Blob() },
    );
    await search();
    await userEvent.click(
      await screen.findByRole("button", { name: "Alien (1979)" }),
    );

    expect(onPick).toHaveBeenCalledWith("data:image/webp;base64,A");
  });

  it("shows the results and warns when part of the sources failed", async () => {
    vi.mocked(searchCovers).mockResolvedValue({
      message: "",
      payload: { candidates: [candidate], warning: coverErrors.invalidKey },
    });
    await search();

    expect(await screen.findByText(coverErrors.invalidKey.en)).toBeVisible();
    expect(screen.getByRole("button", { name: "Alien (1979)" })).toBeEnabled();
  });

  it("searches only the sources that need no key, and tells about the others", async () => {
    await search();

    expect(searchCovers).toHaveBeenCalledWith(
      expect.objectContaining({ sources: ["cinemeta", "tvmaze"] }),
    );
    expect(screen.getByText(/add your TMDB key/)).toBeInTheDocument();
  });

  it("offers only the browser when there is no source", async () => {
    vi.mocked(openImageSearch).mockResolvedValue({
      message: "",
      payload: null,
    });
    open({ kind: "other" });

    expect(
      screen.queryByRole("button", { name: "Search" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Search on Google" }),
    );
    expect(openImageSearch).toHaveBeenCalledWith("Alien cover");
  });

  it("keeps a pasted image within the limits and returns it", async () => {
    open({ shape: "icon", kind: "game" });

    const file = new File(["x"], "a.png", { type: "image/png" });
    paste([file]);

    await waitFor(() =>
      expect(onPick).toHaveBeenCalledWith("data:image/webp;base64,A"),
    );
    expect(readImage).toHaveBeenCalledWith(file, {
      maxWidth: 128,
      maxHeight: 128,
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("says a pasted picture over 20 MB is too large, without reading it", () => {
    open();
    const huge = new File(["x"], "huge.png", { type: "image/png" });
    Object.defineProperty(huge, "size", { value: 21 * 1024 * 1024 });

    paste([huge]);

    expect(screen.getByRole("alert")).toHaveTextContent(/too large/);
    expect(readImage).not.toHaveBeenCalled();
  });

  it("lets a title be pasted in the search field", () => {
    open();

    fireEvent.paste(screen.getByRole("searchbox", { name: /Title/ }), {
      clipboardData: { files: [], getData: () => "Alien" },
    });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("forgets a paste with no image when a search starts", async () => {
    open();
    paste([]);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    vi.mocked(searchCovers).mockResolvedValue({
      message: "",
      payload: { candidates: [] },
    });

    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("Nothing found")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says when what was pasted is not an image", () => {
    open();

    paste([], "some text");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "There is no image to paste",
    );
    expect(
      screen.queryByRole("dialog", { name: "Crop image" }),
    ).not.toBeInTheDocument();
  });
});
