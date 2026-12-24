import type { MouseEvent } from "react";

import { isTextField } from "@/shared/utils";

const isText = (node: Node): node is Text => node.nodeType === Node.TEXT_NODE;

/** The part of a text that is inside a selection. */
const selectedPart = (text: Text, selected: Range) => {
  const part = document.createRange();
  part.selectNodeContents(text);
  if (selected.startContainer === text)
    part.setStart(text, selected.startOffset);
  if (selected.endContainer === text) part.setEnd(text, selected.endOffset);
  return part;
};

/** Looks at the words, not at the boxes: with everything selected, a card or an empty area is not text. */
const isOnSelectedText = (
  target: Element,
  { clientX, clientY }: MouseEvent,
) => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || target.closest("button"))
    return false;
  const selected = selection.getRangeAt(0);
  return [...target.childNodes]
    .filter(isText)
    .filter((text) => selected.intersectsNode(text))
    .flatMap((text) => [...selectedPart(text, selected).getClientRects()])
    .some(
      ({ left, right, top, bottom }) =>
        clientX >= left &&
        clientX <= right &&
        clientY >= top &&
        clientY <= bottom,
    );
};

/** Text keeps the menu of the system, with copy, paste and spelling. */
export const wantsNativeMenu = (event: MouseEvent) =>
  event.target instanceof Element &&
  (isTextField(event.target) || isOnSelectedText(event.target, event));
