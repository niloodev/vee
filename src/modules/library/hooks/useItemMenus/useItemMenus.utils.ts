import { toast } from "@niloodev/frog-ui";
import type { ToastOptions } from "@niloodev/frog-ui";

import { describeProgress } from "@/modules/library/rules";
import type { ItemChange } from "@/modules/library/rules";
import { STATUS_LABELS } from "@/shared/components/atoms";
import type { Message } from "@/shared/i18n";

import { messages } from "./useItemMenus.messages";

const MAX_TITLE = 60;

let lastNotice: number | null = null;

/** One notice at a time, in both domains: those with Undo stay until closed, and would hold back the next ones. */
export const showNotice = (notice: ToastOptions) => {
  if (lastNotice !== null) toast.dismiss(lastNotice);
  lastNotice = toast(notice);
};

/** Keeps a notice small: a title can have 300 characters. */
export const shortTitle = (title: string) =>
  title.length > MAX_TITLE
    ? `${title.slice(0, MAX_TITLE - 1).trimEnd()}…`
    : title;

/** What a change made from the menu did to the item. */
export const describeChange = ({ previous, item }: ItemChange): Message => {
  if (item.rating !== previous.rating)
    return item.rating === 0 ? messages.unrated : messages.rated(item.rating);
  if (item.status === "archived") return messages.archived;
  if (item.domain === "games" || item.status !== previous.status)
    return messages.nowIn(STATUS_LABELS[item.status]);
  if (item.type === "Film") return messages.watched;
  return describeProgress(item).noun.nowOn(item.value + 1);
};

/** Resolves once React has drawn the last change. */
export const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
