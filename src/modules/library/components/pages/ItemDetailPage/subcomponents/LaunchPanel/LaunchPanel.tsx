import { Button } from "@niloodev/frog-ui";

import {
  formatLastPlayed,
  formatMinutes,
} from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./LaunchPanel.messages";
import type { LaunchPanelProps } from "./LaunchPanel.types";

export function LaunchPanel({ game, isFollowed, onLaunch }: LaunchPanelProps) {
  const t = useText();
  const isReady = canLaunch(game);
  const reasons = {
    installed: messages.noLauncher,
    uninstalled: isFollowed ? messages.followed : messages.uninstalled,
    archived: messages.archived,
  };
  const history = [
    game.lastPlayed &&
      `${t(messages.lastPlayed)} ${t(formatLastPlayed(game.lastPlayed))}`,
    game.playtime > 0 && t(messages.played(formatMinutes(game.playtime))),
  ].filter(Boolean);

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
        {isReady ? (
          <div className="truncate text-text-body" title={game.launcher}>
            {game.launcher}
          </div>
        ) : (
          <p className="text-text-body">{t(reasons[game.status])}</p>
        )}
        {history.length > 0 && (
          <div className="mt-1 text-text-dim">{history.join(" · ")}</div>
        )}
      </div>
    </section>
  );
}
