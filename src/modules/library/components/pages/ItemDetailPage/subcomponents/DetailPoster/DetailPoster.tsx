import { Button, Cover, Dialog, IconButton, Tooltip } from "@niloodev/frog-ui";

import { CoverButton } from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { ImagePicker } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { COVER_LIMITS, focusSibling, whenClosed } from "@/shared/utils";

import { useDetailPoster } from "./DetailPoster.hook";
import { messages } from "./DetailPoster.messages";
import type { DetailPosterProps } from "./DetailPoster.types";

export function DetailPoster({ item, onPatch }: DetailPosterProps) {
  const t = useText();
  const { isPicking, openPicker, closePicker, setCover } = useDetailPoster({
    onPatch,
  });

  return (
    <div>
      <Cover
        title={item.title}
        src={item.cover || undefined}
        alt={item.cover ? t(messages.alt(item.title)) : undefined}
        color={item.domain === "games" ? item.color || undefined : undefined}
        aspect={2 / 3}
        glow
        loading="eager"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="upload" size={14} />}
          aria-label={t(item.cover ? messages.change : messages.upload)}
          onClick={openPicker}
        >
          {t(item.cover ? messages.changeShort : messages.uploadShort)}
        </Button>
        <CoverButton item={item} onPick={(cover) => onPatch({ cover })} />
        {item.cover && (
          <Tooltip content={t(messages.remove)}>
            <IconButton
              variant="outline"
              size="sm"
              icon={<Icon name="x" size={15} />}
              label={t(messages.remove)}
              onClick={(event) => {
                focusSibling(event);
                onPatch({ cover: "" });
              }}
            />
          </Tooltip>
        )}
      </div>
      <Dialog
        open={isPicking}
        onOpenChange={whenClosed(closePicker)}
        title={t(item.cover ? messages.change : messages.upload)}
        closeLabel={t(frogMessages.closeDialog)}
      >
        <ImagePicker
          label={t(messages.cover)}
          image={item.cover}
          onChange={setCover}
          limits={COVER_LIMITS}
          aspect={2 / 3}
        />
      </Dialog>
    </div>
  );
}
