import { afterEach, describe, expect, it } from "vitest";

import { focusPageTitle, pageTitle } from "./itemOpener";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("focusPageTitle", () => {
  it("skips the page behind the one in use", () => {
    document.body.innerHTML = `
      <div inert><h1 data-page-title tabindex="-1">Library</h1></div>
      <h1 data-page-title tabindex="-1">Item</h1>`;
    focusPageTitle();

    expect(document.activeElement).toHaveTextContent("Item");
  });

  it("finds nothing on a page without a title", () => {
    expect(pageTitle()).toBeNull();
  });
});
