import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { encodeImage } from "@/shared/utils";

import { ImageUpload } from "./ImageUpload";

vi.mock("@/shared/utils", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  encodeImage: vi.fn(),
}));

const limits = { maxWidth: 480, maxHeight: 720 };
const onUpload = vi.fn();
const image = () =>
  screen.getByRole("dialog").querySelector("img") as HTMLImageElement;
const frame = () => screen.getByRole("group", { name: /^Crop area/ });
const use = () => screen.getByRole("button", { name: "Use image" });
const area = () => vi.mocked(encodeImage).mock.calls.at(-1)?.[1];

const load = (width: number, height: number) => {
  Object.defineProperty(image(), "naturalWidth", { value: width });
  Object.defineProperty(image(), "naturalHeight", { value: height });
  fireEvent.load(image());
};

beforeEach(async () => {
  onUpload.mockReset();
  vi.mocked(encodeImage).mockReset().mockReturnValue("data:image/webp;base64,");
  vi.stubGlobal(
    "URL",
    Object.assign(URL, {
      createObjectURL: vi.fn(() => "blob:one"),
      revokeObjectURL: vi.fn(),
    }),
  );
  render(
    <ImageUpload label="Upload cover" limits={limits} onUpload={onUpload} />,
  );
  await userEvent.upload(
    screen.getByLabelText("Upload cover", { selector: "input" }),
    new File(["x"], "a.png", { type: "image/png" }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("uploading an image", () => {
  it("crops the center with the proportion asked for", async () => {
    expect(use()).toBeDisabled();
    load(1000, 600);

    await userEvent.click(use());

    expect(area()).toEqual({ x: 300, y: 0, width: 400, height: 600 });
    expect(onUpload).toHaveBeenCalledWith("data:image/webp;base64,");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:one");
  });

  it("moves the image when it is dragged", async () => {
    load(1000, 600);
    const area = frame();
    area.setPointerCapture = vi.fn();
    area.getBoundingClientRect = () => ({ width: 220, height: 330 }) as DOMRect;

    fireEvent.pointerMove(area, { clientX: 0, clientY: 0 });
    fireEvent.pointerDown(area, { clientX: 110, clientY: 100 });
    fireEvent.pointerMove(area, { clientX: 55, clientY: 100 });
    fireEvent.pointerUp(area);
    fireEvent.pointerMove(area, { clientX: 0, clientY: 100 });
    await userEvent.click(use());

    expect(vi.mocked(encodeImage).mock.calls[0][1].x).toBeCloseTo(400);
  });

  it("works with the keyboard", async () => {
    load(1000, 600);
    frame().focus();

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await userEvent.click(use());
    expect(area()?.x).toBeCloseTo(340);
  });

  it("zooms with plus and minus", async () => {
    load(1000, 600);
    frame().focus();

    await userEvent.keyboard("+++++-");
    await userEvent.click(use());

    expect(area()?.height).toBeCloseTo(600 / 1.4);
  });

  it("keeps everything as it was when canceled", async () => {
    load(1000, 600);

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onUpload).not.toHaveBeenCalled();
  });

  it("explains when the file is not an image", () => {
    fireEvent.error(image());

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not read this image",
    );
    expect(use()).toBeDisabled();
  });
});
