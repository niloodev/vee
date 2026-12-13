import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

class StillObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("IntersectionObserver", StillObserver);
vi.stubGlobal("ResizeObserver", StillObserver);

if (typeof HTMLElement !== "undefined") {
  HTMLElement.prototype.showPopover = function () {
    this.style.display = "block";
  };
  HTMLElement.prototype.hidePopover = function () {
    this.style.display = "";
  };
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
  Element.prototype.getAnimations = () => [];
}

if (typeof document !== "undefined") {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const top = [...document.querySelectorAll("dialog[open]")].at(-1);
    top?.dispatchEvent(new Event("cancel", { cancelable: true }));
  });
}

afterEach(cleanup);
