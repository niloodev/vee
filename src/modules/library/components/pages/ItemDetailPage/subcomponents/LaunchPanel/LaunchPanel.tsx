import { formatLastPlayed } from "@/modules/library/library.utils";
import { canLaunch } from "@/modules/library/rules";
import { Button, Icon } from "@/shared/components/atoms";

import type { LaunchPanelProps } from "./LaunchPanel.types";

export function LaunchPanel({ game, onLaunch }: LaunchPanelProps) {
  const isReady = canLaunch(game);

  return (
    <section
      aria-label="Launch"
      className="mb-5 flex items-center gap-4 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      <Button
        variant="primary"
        icon={<Icon name="play" size={15} />}
        disabled={!isReady}
        onClick={onLaunch}
      >
        Launch game
      </Button>
      <div className="min-w-0 text-[12px]">
        <div className="truncate text-text-body" title={game.launcher}>
          {isReady
            ? game.launcher
            : game.status === "archived"
              ? "Restore this game to launch it."
              : "Set a launcher in Edit to open it from here."}
        </div>
        {game.lastPlayed && (
          <div className="mt-1 text-text-dim">
            Last played: {formatLastPlayed(game.lastPlayed)}
          </div>
        )}
      </div>
    </section>
  );
}
