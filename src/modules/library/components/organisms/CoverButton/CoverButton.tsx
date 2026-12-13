"use client";

import { Button } from "@niloodev/frog-ui";

import { CoverSearch } from "@/modules/library/components/organisms/CoverSearch";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./CoverButton.messages";
import { useCoverButton } from "./CoverButton.hook";
import type { CoverButtonProps } from "./CoverButton.types";

export function CoverButton({
  item,
  shape = "cover",
  onPick,
}: CoverButtonProps) {
  const t = useText();
  const { kind, isOpen, open, close } = useCoverButton({ item });

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="search" size={14} />}
        aria-label={t(messages[shape])}
        onClick={open}
      >
        {t(messages.searchShort)}
      </Button>
      {isOpen && (
        <CoverSearch
          kind={kind}
          shape={shape}
          title={item.title}
          onPick={onPick}
          onClose={close}
        />
      )}
    </>
  );
}
