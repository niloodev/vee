import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
      useImagePicker({ image: "", limits: LIMITS, onChange }),
    );

    await act(() => result.current.take(new File(["x"], "a.png")));

    expect(onChange).toHaveBeenCalledWith(IMAGE);
  });

  it("refuses a file over 20 MB before reading it", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useImagePicker({ image: "", limits: LIMITS, onChange }),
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
      useImagePicker({ image: "", limits: LIMITS, onChange }),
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
