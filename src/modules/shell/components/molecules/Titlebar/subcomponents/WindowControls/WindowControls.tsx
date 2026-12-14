import { IconButton } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./WindowControls.messages";
import type { WindowControlsProps } from "./WindowControls.types";

/** The window buttons, grouped so the flush `Topbar` takes them to the edge and turns the last one red. */
export function WindowControls({
  isMaximized,
  onMinimize,
  onToggleMaximize,
  onClose,
}: WindowControlsProps) {
  const t = useText();
  const toggle = t(isMaximized ? messages.restore : messages.maximize);

  return (
    <div>
      <IconButton
        variant="ghost"
        icon={<Icon name="minus" size={14} />}
        label={t(messages.minimize)}
        onClick={onMinimize}
      />
      <IconButton
        variant="ghost"
        icon={<Icon name={isMaximized ? "copy" : "square"} size={12} />}
        label={toggle}
        onClick={onToggleMaximize}
      />
      <IconButton
        variant="ghost"
        icon={<Icon name="x" size={14} />}
        label={t(messages.close)}
        onClick={onClose}
      />
    </div>
  );
}
