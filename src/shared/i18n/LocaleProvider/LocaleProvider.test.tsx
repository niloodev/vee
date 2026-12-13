import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { message } from "../i18n.utils";
import { LocaleProvider } from "./LocaleProvider";
import { useText } from "./LocaleProvider.context";

const greeting = message("Hello", "Olá");

function Greeting() {
  return <p>{useText()(greeting)}</p>;
}

afterEach(() => {
  vi.restoreAllMocks();
});

it("follows the system until a language is picked, and tells the document", () => {
  vi.spyOn(navigator, "language", "get").mockReturnValue("pt-BR");
  const { rerender } = render(
    <LocaleProvider preference="">
      <Greeting />
    </LocaleProvider>,
  );
  expect(screen.getByText("Olá")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("pt-BR");

  rerender(
    <LocaleProvider preference="en">
      <Greeting />
    </LocaleProvider>,
  );
  expect(screen.getByText("Hello")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("en");
});

it("changes with the system while no language is picked", () => {
  const language = vi.spyOn(navigator, "language", "get");
  language.mockReturnValue("en-US");
  render(
    <LocaleProvider preference="">
      <Greeting />
    </LocaleProvider>,
  );

  language.mockReturnValue("pt-BR");
  act(() => {
    window.dispatchEvent(new Event("languagechange"));
  });

  expect(screen.getByText("Olá")).toBeInTheDocument();
});
