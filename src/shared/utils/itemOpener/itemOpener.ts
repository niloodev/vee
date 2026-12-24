const OPENER = "[data-open-item]";

const buttonOf = (holder: Element | null) =>
  holder?.closest<HTMLElement>("button") ??
  holder?.querySelector<HTMLElement>("h2 button, h3 button") ??
  null;

/** The item of the card, featured card or row under an element, and the button to give the focus back to: the one pressed, or the one that opens the item. */
export const itemAt = (target: Element) => {
  const holder =
    target.closest<HTMLElement>(`${OPENER}, [data-featured-item]`) ??
    target.closest("tr")?.querySelector<HTMLElement>(OPENER);
  if (!holder) return null;
  const { openItem, featuredItem } = holder.dataset;
  return {
    id: Number(openItem ?? featuredItem),
    opener: target.closest("button") ?? buttonOf(holder),
  };
};

/** Moves the focus to the card or row of an item, and tells whether there is one. */
export const focusItem = (id: number | undefined) => {
  const button = buttonOf(document.querySelector(`[data-open-item="${id}"]`));
  button?.focus();
  return button !== null;
};

/** Whether an item has a card, featured card or row on the screen. */
export const isItemShown = (id: number) =>
  document.querySelector(
    `[data-open-item="${id}"], [data-featured-item="${id}"]`,
  ) !== null;

/** The items beside one on the screen: the next one first, then the one before. */
export const itemsAround = (id: number) => {
  const ids = [...document.querySelectorAll<HTMLElement>(OPENER)].map(
    ({ dataset }) => Number(dataset.openItem),
  );
  const place = ids.indexOf(id);
  return place < 0
    ? []
    : [ids[place + 1], ids[place - 1]].filter((other) => other !== undefined);
};

/** Where the focus goes when what had it is gone: the title of the page in use, not of the one behind it. */
export const pageTitle = () =>
  [...document.querySelectorAll<HTMLElement>("[data-page-title]")].find(
    (title) => !title.closest("[inert]"),
  ) ?? null;

export const focusPageTitle = () => pageTitle()?.focus();
