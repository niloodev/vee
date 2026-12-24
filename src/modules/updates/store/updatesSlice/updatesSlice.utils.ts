import type { UpdateState } from "./updatesSlice.types";

/** The newer version a state is about, if there is one. */
export const updateOf = (state: UpdateState) =>
  "update" in state ? state.update : null;
