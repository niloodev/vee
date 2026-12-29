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
  const more = <MoreButton title={model.title} menu={menu} isOverImage />;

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
        model.actionLabel ? (
          <div className="flex items-center gap-2">
            <Button
              aria-label={t(messages.action(model.actionLabel, model.title))}
              onClick={onAction}
              variant="primary"
              size="sm"
              icon={<Icon name="play" size={13} />}
            >
              {model.actionLabel}
            </Button>
            {more}
          </div>
        ) : (
          more
        )
      }
    >
      <div className="flex flex-col gap-3">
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
            <span className="text-[12px] text-text-strong">
              {model.progress.text} · {model.progress.pct}%
            </span>
          </div>
        )}

        {model.meta && (
          <div className="flex items-center gap-3.5 text-[12px] text-text-strong">
            {model.meta.genres && (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="layers" size={12} />
                {model.meta.genres}
              </span>
            )}
            {model.meta.lastPlayed && (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="refresh" size={11} />
                {model.meta.lastPlayed}
              </span>
            )}
          </div>
        )}
      </div>
    </Featured>
  );
}
