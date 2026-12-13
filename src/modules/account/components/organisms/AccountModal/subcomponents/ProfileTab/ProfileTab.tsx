import { Input } from "@niloodev/frog-ui";

import { getInitials } from "@/modules/account/account.utils";
import { LanguageSelect } from "@/modules/account/components/molecules";
import { Icon } from "@/shared/components/atoms";
import { AvatarUpload } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./ProfileTab.messages";
import type { ProfileTabProps } from "../../AccountModal.types";
import { SectionLabel } from "../SectionLabel";

export function ProfileTab({ draft, setField, setLanguage }: ProfileTabProps) {
  const t = useText();
  const initials = getInitials(draft.displayName || draft.username);

  return (
    <div className="flex flex-col gap-5">
      <AvatarUpload
        value={draft.avatar}
        initials={initials}
        onUpload={(dataUrl) => setField("avatar", dataUrl)}
        onRemove={() => setField("avatar", "")}
      />

      <div className="flex flex-col gap-4">
        <SectionLabel>{t(messages.identity)}</SectionLabel>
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
    </div>
  );
}
