import { IconButton, Tooltip } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "../../Titlebar.messages";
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
      <Tooltip content={t(messages.minimize)} side="bottom">
        <IconButton
          variant="ghost"
          icon={<Icon name="minus" size={14} />}
          label={t(messages.minimize)}
          onClick={onMinimize}
        />
      </Tooltip>
      <Tooltip content={toggle} side="bottom">
        <IconButton
          variant="ghost"
          icon={
            isMaximized ? (
              <Icon name="restore" size={14} />
            ) : (
              <Icon name="square" size={12} />
            )
          }
          label={toggle}
          onClick={onToggleMaximize}
        />
      </Tooltip>
      <Tooltip content={t(messages.close)} side="bottom">
        <IconButton
          variant="ghost"
          icon={<Icon name="x" size={14} />}
          label={t(messages.close)}
          onClick={onClose}
        />
      </Tooltip>
    </div>
  );
}
