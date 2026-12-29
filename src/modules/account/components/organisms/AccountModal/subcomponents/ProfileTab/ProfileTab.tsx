import { Heading, Input, Switch } from "@niloodev/frog-ui";

import { profileMessages } from "@/modules/account/account.messages";
import { LanguageSelect } from "@/modules/account/components/molecules";
import { Icon } from "@/shared/components/atoms";
import { ImagePicker } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";
import { AVATAR_LIMITS } from "@/shared/utils";

import { messages } from "./ProfileTab.messages";
import type { ProfileTabProps } from "../../AccountModal.types";

export function ProfileTab({ draft, setField, setLanguage }: ProfileTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-5">
      <ImagePicker
        label={t(profileMessages.avatar)}
        image={draft.avatar}
        onChange={(avatar) => setField("avatar", avatar)}
        limits={AVATAR_LIMITS}
        aspect={1}
        shape="circle"
        isCompact
      />

      <div className="flex flex-col gap-4">
        <Heading level={3} size="sm">
          {t(messages.identity)}
        </Heading>
        <Input
          label={t(messages.displayName)}
          icon={<Icon name="note" size={14} />}
          value={draft.displayName}
          onChange={(event) => setField("displayName", event.target.value)}
          placeholder={t(messages.displayPlaceholder)}
        />
        <Input
          label={t(messages.username)}
          icon={<Icon name="terminal" size={14} />}
          value={draft.username}
          onChange={(event) => setField("username", event.target.value)}
          placeholder={t(messages.usernamePlaceholder)}
        />
        <LanguageSelect value={draft.language} onChange={setLanguage} />
      </div>

      <div className="flex flex-col gap-4">
        <Heading level={3} size="sm">
          {t(messages.window)}
        </Heading>
        <Switch
          side="end"
          label={t(messages.staysOpen)}
          description={t(messages.staysOpenHint)}
          checked={draft.staysOpen}
          onCheckedChange={(checked) => setField("staysOpen", checked)}
        />
      </div>
    </div>
  );
}
