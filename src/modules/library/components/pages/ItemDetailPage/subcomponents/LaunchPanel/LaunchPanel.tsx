import { Button } from "@niloodev/frog-ui";

import { formatLastPlayed } from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./LaunchPanel.messages";
import type { LaunchPanelProps } from "./LaunchPanel.types";

export function LaunchPanel({ game, onLaunch }: LaunchPanelProps) {
  const t = useText();
  const isReady = canLaunch(game);

  return (
    <section
      aria-label={t(messages.section)}
      className="mb-5 flex items-center gap-4 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      <Button
        variant="primary"
        icon={<Icon name="play" size={15} />}
        disabled={!isReady}
        onClick={onLaunch}
      >
        {t(messages.launch)}
      </Button>
      <div className="min-w-0 text-[12px]">
        <div className="truncate text-text-body" title={game.launcher}>
          {isReady
            ? game.launcher
            : game.status === "archived"
              ? t(messages.archived)
              : t(messages.noLauncher)}
        </div>
        {game.lastPlayed && (
          <div className="mt-1 text-text-dim">
            {t(messages.lastPlayed)} {t(formatLastPlayed(game.lastPlayed))}
          </div>
        )}
      </div>
    </section>
  );
}
