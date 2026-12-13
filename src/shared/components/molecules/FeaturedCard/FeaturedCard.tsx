import {
  Avatar,
  Button,
  FeaturedCard as Featured,
  ProgressBar,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import { itemBorder } from "@/shared/utils";

import { messages } from "./FeaturedCard.messages";
import type { FeaturedCardProps } from "./FeaturedCard.types";

export function FeaturedCard({ model, onOpen, onAction }: FeaturedCardProps) {
  const t = useText();
  const border = itemBorder(model.color);

  return (
    <Featured
      title={model.title}
      kind={model.eyebrowLabel}
      caption={model.caption}
      src={model.cover}
      tone={model.tone}
      style={border.style}
      className={border.className}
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
        <Button
          aria-label={`${model.actionLabel} ${model.title}`}
          onClick={onAction}
          variant="primary"
          size="sm"
          icon={<Icon name={model.actionIcon ?? "play"} size={13} />}
        >
          {model.actionLabel}
        </Button>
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

        {!model.isOpenAction && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t(messages.open(model.title))}
              onClick={onOpen}
            >
              {t(messages.openShort)}
            </Button>
          </div>
        )}
      </div>
    </Featured>
  );
}
