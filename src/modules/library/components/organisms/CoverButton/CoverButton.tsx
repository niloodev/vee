"use client";

import { useState } from "react";

import { CoverSearch } from "@/modules/library/components/organisms/CoverSearch";
import { coverKindOf } from "@/modules/library/services";
import { Button, Icon } from "@/shared/components/atoms";

import type { CoverButtonProps } from "./CoverButton.types";

export function CoverButton({ item, onPick }: CoverButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const kind = coverKindOf(item);

  if (!kind) return null;

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="search" size={14} />}
        onClick={() => setIsOpen(true)}
      >
        Search cover
      </Button>
      {isOpen && (
        <CoverSearch
          kind={kind}
          title={item.title}
          onPick={onPick}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
