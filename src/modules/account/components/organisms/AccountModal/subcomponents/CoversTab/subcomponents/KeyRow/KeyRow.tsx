import { Button, StatusDot } from "@niloodev/frog-ui";

import { KeyDialog } from "@/modules/integrations/components/molecules";
import { useText } from "@/shared/i18n";

import { useKeyRow } from "./KeyRow.hook";
import { messages } from "./KeyRow.messages";
import type { KeyRowProps } from "./KeyRow.types";

/** A site that gives more images with a key of the person. */
export function KeyRow(props: KeyRowProps) {
  const t = useText();
  const { name, about } = props.info;
  const {
    guide,
    addRef,
    hasKey,
    isRemoving,
    isAsking,
    ask,
    close,
    save,
    remove,
  } = useKeyRow(props);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-text-strong">{name}</p>
        <p className="text-[12px] text-text-dim">{t(about)}</p>
      </div>
      <StatusDot tone={hasKey ? "success" : "neutral"}>
        {t(hasKey ? messages.on : messages.off)}
      </StatusDot>
      {hasKey && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={t(messages.removeFor(name))}
          loading={isRemoving}
          onClick={remove}
        >
          {t(messages.remove)}
        </Button>
      )}
      <Button
        ref={addRef}
        variant="secondary"
        size="sm"
        aria-label={t(
          hasKey ? messages.changeFor(name) : messages.addFor(name),
        )}
        onClick={ask}
      >
        {t(hasKey ? messages.change : messages.add)}
      </Button>
      {isAsking && <KeyDialog guide={guide} onDone={save} onClose={close} />}
    </div>
  );
}
