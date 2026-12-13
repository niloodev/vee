"use client";

import { coverKindOf } from "@/modules/library/services";
import { useOpenState } from "@/shared/hooks";

import type { CoverButtonProps } from "./CoverButton.types";

export const useCoverButton = ({ item }: Pick<CoverButtonProps, "item">) => ({
  kind: coverKindOf(item),
  ...useOpenState(),
});
