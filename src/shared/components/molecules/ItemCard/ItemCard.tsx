import {
  Avatar,
  Badge,
  PosterCard,
  ProgressBar,
  Rating,
  VisuallyHidden,
} from "@niloodev/frog-ui";

import { Icon, StatusBadge } from "@/shared/components/atoms";
import { MoreButton } from "@/shared/components/molecules/MoreButton";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./ItemCard.messages";
import type { ItemCardProps } from "./ItemCard.types";

export function ItemCard({ model, onOpen, menu, titleLevel }: ItemCardProps) {
  const t = useText();
  const isGame = model.kind === "games";

  return (
    <PosterCard
      data-open-item={model.id}
      title={model.title}
      titleLevel={titleLevel}
      subtitle={model.subtitle}
      src={model.cover}
      tone={model.typeChip?.tone ?? "accent"}
      color={model.color}
      onSelect={onOpen}
      badge={<StatusBadge status={model.status} />}
      corner={
        model.typeChip && (
          <>
            <Icon name={model.typeChip.icon} size={13} />
            <VisuallyHidden>{model.typeChip.label}</VisuallyHidden>
          </>
        )
      }
      footer={
        <div className="flex flex-col gap-2.5">
          {model.meta && (
            <div className="truncate text-[12px] text-text-dim">
              {model.meta}
            </div>
          )}

          {(model.iconChip || model.ready) && (
            <div className="flex items-center justify-between gap-2">
              {model.iconChip && (
                <Avatar
                  name={model.title}
                  src={model.iconChip.src}
                  initials={model.iconChip.initials}
                  size="sm"
                  variant="plain"
                  decorative
                />
              )}
              {model.ready && (
                <Badge tone="accent" dot className="ml-auto">
                  {t(messages.ready)}
                </Badge>
              )}
            </div>
          )}

          {model.progress && (
            <div className="flex flex-col gap-1.5">
              <ProgressBar
                variant="bar"
                size="sm"
                aria-label={t(messages.progress)}
                value={model.progress.value}
                max={model.progress.total}
              />
              <div className="flex items-baseline justify-between gap-2 text-[12px] text-text-dim">
                <span className="truncate">{model.progress.text}</span>
                <span className="flex-none text-text-body">
                  {model.progress.pct}%
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {(model.rating > 0 || isGame) && (
                <Rating
                  readOnly
                  label={t(messages.rating)}
                  size="sm"
                  emptyLabel={t(messages.unrated)}
                  scoreLabel={(score, max) => t(frogMessages.score(score, max))}
                  value={model.rating}
                  showValue={!isGame || model.rating === 0}
                />
              )}
            </div>
            <div className="relative z-[1] flex-none">
              <MoreButton title={model.title} menu={menu} />
            </div>
          </div>
        </div>
      }
    />
  );
}
