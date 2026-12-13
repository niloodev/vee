"use client";

import { InstalledGames } from "@/modules/library/components/organisms/InstalledGames";
import { Button, Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { useInstalledButton } from "./InstalledButton.hook";
import { messages } from "./InstalledButton.messages";
import type { InstalledButtonProps } from "./InstalledButton.types";

export function InstalledButton({ onPick }: InstalledButtonProps) {
  const t = useText();
  const { isOpen, open, close } = useInstalledButton();

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="hardDrive" size={14} />}
        onClick={open}
      >
        {t(messages.choose)}
      </Button>
      {isOpen && <InstalledGames onPick={onPick} onClose={close} />}
    </>
  );
}
