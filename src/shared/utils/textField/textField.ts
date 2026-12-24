const TEXT_FIELD = [
  "textarea",
  "[contenteditable='true']",
  ...["text", "search", "password", "number", "url", "email"].map(
    (type) => `input[type="${type}"]`,
  ),
  "input:not([type])",
].join(", ");

/** Whether an element takes typed text, and so keeps the menu of the system. */
export const isTextField = (target: Element) =>
  target.closest(TEXT_FIELD) !== null;
