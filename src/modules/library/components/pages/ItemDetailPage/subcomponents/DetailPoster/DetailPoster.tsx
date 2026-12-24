import { Button, Cover, Dialog, IconButton, Tooltip } from "@niloodev/frog-ui";

import {
  CoverButton,
  CoverSearch,
} from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { ImagePicker, MenuArea } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { COVER_LIMITS, focusSibling, whenClosed } from "@/shared/utils";

import { useDetailPoster } from "./DetailPoster.hook";
import { messages } from "./DetailPoster.messages";
import type { DetailPosterProps } from "./DetailPoster.types";

export function DetailPoster({ item, onPatch }: DetailPosterProps) {
  const t = useText();
  const {
    menu,
    menuOf,
    uploadRef,
    kind,
    isPicking,
    openPicker,
    closePicker,
    isSearching,
    closeSearch,
    setCover,
  } = useDetailPoster({
    item,
    onPatch,
  });

  return (
    <>
      <MenuArea {...menu} menuOf={menuOf}>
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
            ref={uploadRef}
            variant="secondary"
            size="sm"
            icon={<Icon name="image" size={14} />}
            aria-label={t(item.cover ? messages.change : messages.upload)}
            onClick={openPicker}
          >
            {t(item.cover ? messages.changeShort : messages.uploadShort)}
          </Button>
          <CoverButton item={item} onPick={setCover} />
          {item.cover && (
            <Tooltip content={t(messages.remove)}>
              <IconButton
                variant="outline"
                size="sm"
                icon={<Icon name="trash" size={15} />}
                label={t(messages.remove)}
                onClick={(event) => {
                  focusSibling(event);
                  setCover("");
                }}
              />
            </Tooltip>
          )}
        </div>
      </MenuArea>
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
      {isSearching && (
        <CoverSearch
          kind={kind}
          shape="cover"
          title={item.title}
          onPick={setCover}
          onClose={closeSearch}
        />
      )}
    </>
  );
}
