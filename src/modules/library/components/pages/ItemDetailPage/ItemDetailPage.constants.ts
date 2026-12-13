/** The title gets smaller as it grows, so a long one still leaves room for the progress at 1280 x 720. */
export const TITLE_SIZES = [
  { upTo: 40, className: "text-[56px]" },
  { upTo: 90, className: "text-[40px]" },
  { upTo: Infinity, className: "text-[32px]" },
] as const;
