import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CardModel } from "@/shared/types";

import { ItemCard } from "./ItemCard";

const card = (patch: Partial<CardModel>): CardModel => ({
  id: 1,
  kind: "media",
  title: "Severance",
  status: "backlog",
  typeChip: { label: "Series", icon: "tv", tone: "accent" },
  rating: 0,
  ...patch,
});

describe("ItemCard rating", () => {
  it("says in words that a game has no rating", () => {
    render(
      <ItemCard
        model={card({ kind: "games" })}
        onOpen={() => {}}
        menu={() => null}
      />,
    );

    expect(screen.getByText("Unrated")).toBeInTheDocument();
  });

  it("leaves the rating out of a title with none", () => {
    render(<ItemCard model={card({})} onOpen={() => {}} menu={() => null} />);

    expect(screen.queryByText("Unrated")).toBeNull();
  });
});
