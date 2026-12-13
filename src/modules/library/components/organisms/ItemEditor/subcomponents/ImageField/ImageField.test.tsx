import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ICON_LIMITS } from "@/shared/utils";

import { ImageField } from "./ImageField";

const onChange = vi.fn();
const open = (image = "") =>
  render(
    <ImageField
      label="Icon"
      shape="icon"
      image={image}
      limits={ICON_LIMITS}
      onChange={onChange}
    />,
  );
const paste = (target: Element, name?: string) =>
  fireEvent.paste(target, {
    clipboardData: {
      files: name ? [new File(["x"], name, { type: "image/png" })] : [],
      getData: () => "",
    },
  });
const upload = () => screen.getByRole("button", { name: "Upload icon" });
const croppers = () => screen.queryAllByRole("dialog", { name: "Crop image" });

beforeEach(() => {
  onChange.mockReset();
  let count = 0;
  vi.stubGlobal(
    "URL",
    Object.assign(URL, {
      createObjectURL: () => `blob:${(count += 1)}`,
      revokeObjectURL: vi.fn(),
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ImageField", () => {
  it("opens the cropper with a pasted image, and starts again with another one", () => {
    open();
    paste(upload(), "a.png");
    fireEvent.error(croppers()[0].querySelector("img")!);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    paste(upload(), "b.png");

    expect(croppers()).toHaveLength(1);
    expect(croppers()[0].querySelector("img")).toHaveAttribute("src", "blob:2");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not open a second cropper when pasting inside the first one", () => {
    open();
    paste(upload(), "a.png");

    paste(screen.getByRole("button", { name: "Cancel" }), "b.png");

    expect(croppers()).toHaveLength(1);
    expect(croppers()[0].querySelector("img")).toHaveAttribute("src", "blob:1");
  });

  it("says when there is no image to paste", () => {
    open();

    paste(upload());

    expect(screen.getByRole("alert")).toHaveTextContent(
      "There is no image to paste",
    );
  });

  it("keeps the focus in the field when the image is removed", async () => {
    open("data:image/png;base64,AAAA");

    await userEvent.click(screen.getByRole("button", { name: "Remove icon" }));

    expect(onChange).toHaveBeenCalledWith("");
    expect(upload()).toHaveFocus();
  });
});
