"use client";

import { DropdownMenu, IconButton } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { useMoreButton } from "./MoreButton.hook";
import { messages } from "./MoreButton.messages";
import type { MoreButtonProps } from "./MoreButton.types";

/** The visible way to the menu of an item, for people who do not think of a right click. */
export function MoreButton({
  title,
  menu,
  isOverImage = false,
}: MoreButtonProps) {
  const t = useText();
  const { isOpen, changeOpen, items } = useMoreButton({ menu });
  const label = t(messages.actions(title));

  return (
    <DropdownMenu
      open={isOpen}
      onOpenChange={changeOpen}
      label={title}
      items={items}
      align="end"
      trigger={
        <IconButton
          variant={isOverImage ? "outline" : "ghost"}
          size="sm"
          icon={<Icon name="ellipsis" size={16} />}
          label={label}
        />
      }
    />
  );
}
