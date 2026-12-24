import {
  Avatar,
  Button,
  FeaturedCard as Featured,
  ProgressBar,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { MoreButton } from "@/shared/components/molecules/MoreButton";
import { useText } from "@/shared/i18n";

import { messages } from "./FeaturedCard.messages";
import type { FeaturedCardProps } from "./FeaturedCard.types";

export function FeaturedCard({
  model,
  onOpen,
  onAction,
  menu,
}: FeaturedCardProps) {
  const t = useText();

  return (
    <Featured
      data-featured-item={model.id}
      title={model.title}
      kind={model.eyebrowLabel}
      caption={model.caption}
      src={model.image}
      tone={model.tone}
      color={model.color}
      onSelect={onOpen}
      icon={
        model.iconChip ? (
          <Avatar
            name={model.title}
            src={model.iconChip.src}
            initials={model.iconChip.initials}
            size="sm"
            variant="plain"
            decorative
          />
        ) : (
          model.eyebrowIcon && <Icon name={model.eyebrowIcon} size={15} />
        )
      }
      action={
        model.actionLabel && (
          <Button
            aria-label={t(messages.action(model.actionLabel, model.title))}
            onClick={onAction}
            variant="primary"
            size="sm"
            icon={<Icon name="play" size={13} />}
          >
            {model.actionLabel}
          </Button>
        )
      }
    >
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {model.progress && (
            <div className="flex items-center gap-3">
              <div className="max-w-[200px] flex-1">
                <ProgressBar
                  variant="bar"
                  size="sm"
                  aria-label={t(messages.progress)}
                  value={model.progress.value}
                  max={model.progress.total}
                />
              </div>
              <span className="text-[12px] text-text-body">
                {model.progress.text} · {model.progress.pct}%
              </span>
            </div>
          )}

          {model.meta && (
            <div className="flex items-center gap-3.5 text-[12px] text-text-body">
              {model.meta.genres && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="layers" size={12} className="text-text-dim" />
                  {model.meta.genres}
                </span>
              )}
              {model.meta.lastPlayed && (
                <span className="inline-flex items-center gap-1.5 text-text-dim">
                  <Icon name="refresh" size={11} />
                  {model.meta.lastPlayed}
                </span>
              )}
            </div>
          )}
        </div>
        <MoreButton title={model.title} menu={menu} />
      </div>
    </Featured>
  );
}
