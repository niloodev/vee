import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { readImage } from "@/shared/utils";

import { ImagePicker } from "./ImagePicker";
import { useImagePicker } from "./ImagePicker.hook";

vi.mock("@/shared/utils", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readImage: vi.fn(),
}));

const LIMITS = { maxWidth: 128, maxHeight: 128 };
const IMAGE = "data:image/png;base64,AAAA";

const renderPicker = (image: string, onChange = vi.fn()) =>
  render(
    <ImagePicker
      label="Icon"
      image={image}
      onChange={onChange}
      limits={LIMITS}
      aspect={1}
    />,
  );

const paste = (files: File[], text = "") =>
  fireEvent.paste(screen.getByRole("group", { name: "Icon" }), {
    clipboardData: { files, getData: () => text },
  });

beforeEach(() => {
  vi.mocked(readImage).mockReset();
});

function Holder({ start }: { start: string }) {
  const [image, setImage] = useState(start);
  return (
    <>
      <button
        onClick={(event) => {
          event.currentTarget.blur();
          setImage(IMAGE);
        }}
      >
        found
      </button>
      <ImagePicker
        label="Icon"
        image={image}
        onChange={setImage}
        limits={LIMITS}
        aspect={1}
      />
    </>
  );
}

describe("ImagePicker focus", () => {
  it("does not take the focus when it first shows", () => {
    renderPicker(IMAGE);

    expect(document.body).toHaveFocus();
  });

  it("goes to a visible button when a picture comes from elsewhere", async () => {
    render(<Holder start="" />);

    await userEvent.click(screen.getByRole("button", { name: "found" }));

    const field = screen.getByLabelText("Icon", { selector: "input" });
    expect(field).not.toHaveFocus();
    expect(document.activeElement?.tagName).toBe("BUTTON");
    expect(document.activeElement).not.toHaveTextContent("found");
  });
});

describe("ImagePicker menu", () => {
  const openMenu = () =>
    fireEvent.contextMenu(screen.getByRole("group", { name: "Icon" }));

  it("chooses a picture from the computer", async () => {
    const click = vi
      .spyOn(HTMLInputElement.prototype, "click")
      .mockImplementation(() => {});
    renderPicker("");

    openMenu();
    expect(
      screen.queryByRole("menuitem", { name: "Remove the picture" }),
    ).toBeNull();
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Choose a picture" }),
    );

    expect(click).toHaveBeenCalled();
  });

  it("has the other ways to get a picture, and gives the focus back to the field", async () => {
    render(
      <ImagePicker
        label="Icon"
        image=""
        onChange={vi.fn()}
        limits={LIMITS}
        aspect={1}
        menuItems={[{ label: "Search" }]}
      />,
    );

    openMenu();
    expect(screen.getByRole("menuitem", { name: "Search" })).toBeVisible();
    await userEvent.keyboard("{Escape}");

    expect(document.querySelector("input[type=file]")).toHaveFocus();
  });

  it("adjusts the picture, only when there is one", async () => {
    const fetched = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(new Blob(["x"], { type: "image/png" })));
    const { unmount } = renderPicker("");
    openMenu();
    expect(
      screen.queryByRole("menuitem", { name: "Adjust the picture" }),
    ).toBeNull();
    unmount();

    renderPicker(IMAGE);
    openMenu();
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Adjust the picture" }),
    );

    await waitFor(() =>
      expect(fetched).toHaveBeenCalledWith(IMAGE, expect.anything()),
    );
    fetched.mockRestore();
  });

  it("may read a stored picture in the installed app, which has a policy of its own", () => {
    const config = JSON.parse(
      readFileSync("src-tauri/tauri.conf.json", "utf8"),
    );

    expect(config.app.security.csp["connect-src"].split(" ")).toContain(
      "data:",
    );
  });

  it("says when the picture cannot be adjusted", async () => {
    const fetched = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new TypeError("refused"));
    renderPicker(IMAGE);

    await userEvent.click(screen.getByRole("button", { name: "Adjust" }));

    expect(
      await screen.findByText(/This picture cannot be adjusted/),
    ).toBeVisible();
    fetched.mockRestore();
  });

  it("comes into view when it grows with the focus inside, and only then", () => {
    const original = ResizeObserver;
    let resized = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const scroll = vi.fn();
    const originalScroll = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    const height = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get");
    height.mockReturnValue(100);
    renderPicker(IMAGE);

    height.mockReturnValue(140);
    resized();
    expect(scroll).not.toHaveBeenCalled();

    screen.getAllByRole("button")[0].focus();
    height.mockReturnValue(120);
    resized();
    expect(scroll).not.toHaveBeenCalled();

    height.mockReturnValue(180);
    resized();
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });

    height.mockRestore();
    Element.prototype.scrollIntoView = originalScroll;
    vi.stubGlobal("ResizeObserver", original);
  });

  it("removes the picture and gives the focus to the empty field", async () => {
    render(<Holder start={IMAGE} />);

    openMenu();
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Remove the picture" }),
    );

    expect(document.querySelector("input[type=file]")).toHaveFocus();
  });
});

describe("ImagePicker", () => {
  it("keeps a pasted image within the limits", async () => {
    vi.mocked(readImage).mockResolvedValue(IMAGE);
    const onChange = vi.fn();
    renderPicker("", onChange);

    const file = new File(["x"], "shot.png", { type: "image/png" });
    paste([file]);

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(IMAGE));
    expect(readImage).toHaveBeenCalledWith(file, LIMITS);
  });

  it("says when there is no image to paste", async () => {
    renderPicker("");

    paste([]);

    expect(await screen.findByText("There is no image to paste")).toBeVisible();
  });

  it("says when a picture does not open", async () => {
    vi.mocked(readImage).mockRejectedValue(new Error("broken"));
    renderPicker("");

    paste([new File(["x"], "shot.png", { type: "image/png" })]);

    expect(
      await screen.findByText("That picture does not open. Try another"),
    ).toBeVisible();
  });

  it("takes the image out", async () => {
    const onChange = vi.fn();
    renderPicker(IMAGE, onChange);

    await userEvent.click(screen.getByRole("button", { name: /Remove/ }));

    expect(onChange).toHaveBeenCalledWith("");
  });

  it("shows an image that comes from elsewhere, even after a removal", async () => {
    const onChange = vi.fn();
    const OTHER = "data:image/png;base64,BBBB";
    const { rerender } = renderPicker(IMAGE, onChange);

    await userEvent.click(screen.getByRole("button", { name: /Remove/ }));
    rerender(
      <ImagePicker
        label="Icon"
        image=""
        onChange={onChange}
        limits={LIMITS}
        aspect={1}
      />,
    );
    rerender(
      <ImagePicker
        label="Icon"
        image={OTHER}
        onChange={onChange}
        limits={LIMITS}
        aspect={1}
      />,
    );

    expect(
      screen
        .getAllByRole("img")
        .some((img) => img.getAttribute("src") === OTHER),
    ).toBe(true);
  });
});

describe("useImagePicker", () => {
  it("keeps a chosen file within the limits", async () => {
    vi.mocked(readImage).mockResolvedValue(IMAGE);
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useImagePicker({ label: "Icon", image: "", limits: LIMITS, onChange }),
    );

    await act(() => result.current.take(new File(["x"], "a.png")));

    expect(onChange).toHaveBeenCalledWith(IMAGE);
  });

  it("refuses a file over 20 MB before reading it", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useImagePicker({ label: "Icon", image: "", limits: LIMITS, onChange }),
    );
    const huge = new File(["x"], "huge.png");
    Object.defineProperty(huge, "size", { value: 21 * 1024 * 1024 });

    await act(() => result.current.take(huge));

    expect(readImage).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(result.current.error?.en).toContain("too large");
  });

  it("does not bring back an image read after it was removed", async () => {
    let finish: (image: string) => void = () => {};
    vi.mocked(readImage).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useImagePicker({ label: "Icon", image: "", limits: LIMITS, onChange }),
    );

    let reading: Promise<void> = Promise.resolve();
    act(() => {
      reading = result.current.take(new File(["x"], "a.png"));
    });
    await act(() => result.current.take(null));
    await act(async () => {
      finish(IMAGE);
      await reading;
    });

    expect(onChange).toHaveBeenLastCalledWith("");
  });
});
