import { TITLE_SIZES } from "./ItemDetailPage.constants";

const SMALLEST = TITLE_SIZES[TITLE_SIZES.length - 1];

export const titleSizeOf = (title: string) =>
  (TITLE_SIZES.find(({ upTo }) => title.length <= upTo) ?? SMALLEST).className;
