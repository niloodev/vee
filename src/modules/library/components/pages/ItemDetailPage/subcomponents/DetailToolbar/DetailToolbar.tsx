import { Alert, Button, Container } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./DetailToolbar.messages";
import type { DetailToolbarProps } from "./DetailToolbar.types";

export function DetailToolbar({
  section,
  title,
  error,
  isArchived,
  onBack,
  outside,
  onEdit,
  onToggleArchive,
  onDelete,
}: DetailToolbarProps) {
  const t = useText();

  return (
    <div className="sticky top-0 z-[5] border-b border-border-default bg-background/90 py-3 backdrop-blur-md">
      <Container size="md" className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon name="chevronLeft" size={16} />}
            onClick={onBack}
          >
            {section}
          </Button>
          <span className="min-w-0 truncate text-[12px] text-text-dim">
            / {title}
          </span>
          <div className="ml-auto flex flex-none gap-2">
            {outside && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon name="externalLink" size={14} />}
                onClick={outside.onSelect}
              >
                {outside.label}
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name="pencil" size={14} />}
              onClick={onEdit}
            >
              {t(messages.edit)}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={
                <Icon name={isArchived ? "refresh" : "archive"} size={14} />
              }
              onClick={onToggleArchive}
            >
              {t(isArchived ? messages.restore : messages.archive)}
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={<Icon name="trash" size={14} />}
              onClick={onDelete}
            >
              {t(messages.delete)}
            </Button>
          </div>
        </div>
        {error && <Alert tone="danger">{t(error)}</Alert>}
      </Container>
    </div>
  );
}
