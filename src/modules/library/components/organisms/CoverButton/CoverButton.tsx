"use client";

import { CoverSearch } from "@/modules/library/components/organisms/CoverSearch";
import { Button, Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./CoverButton.messages";
import { useCoverButton } from "./CoverButton.hook";
import type { CoverButtonProps } from "./CoverButton.types";

export function CoverButton({ item, onPick }: CoverButtonProps) {
  const t = useText();
  const { kind, isOpen, open, close } = useCoverButton({ item });

  if (!kind) return null;

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="search" size={14} />}
        aria-label={t(messages.search)}
        onClick={open}
      >
        {t(messages.searchShort)}
      </Button>
      {isOpen && (
        <CoverSearch
          kind={kind}
          title={item.title}
          onPick={onPick}
          onClose={close}
        />
      )}
    </>
  );
}
