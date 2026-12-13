/** A count typed in a field: whole and never negative, with empty as zero. */
export const toCount = (typed: number | null) =>
  Math.max(0, Math.trunc(typed ?? 0));
