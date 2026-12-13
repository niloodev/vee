import { Icon, Input, Switch } from "@/shared/components/atoms";
import { AvatarUpload } from "@/shared/components/molecules";

import { getInitials } from "@/modules/account/account.utils";
import { TerminalPrompt } from "@/modules/account/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./WelcomeProfile.messages";
import type { WelcomeStepProps } from "../../WelcomeModal.types";

export function WelcomeProfile({ draft, setField, samples }: WelcomeStepProps) {
  const t = useText();
  const initials = getInitials(draft.displayName || draft.username);

  return (
    <div className="flex flex-col gap-[18px]">
      <TerminalPrompt label={t(messages.prompt)} />

      <AvatarUpload
        value={draft.avatar}
        initials={initials}
        onUpload={(dataUrl) => setField("avatar", dataUrl)}
        onRemove={() => setField("avatar", "")}
      />

      <Input
        label={t(messages.displayName)}
        prefix={<Icon name="note" size={14} />}
        value={draft.displayName}
        onChange={(event) => setField("displayName", event.target.value)}
        placeholder={t(messages.displayPlaceholder)}
      />

      <Input
        label={t(messages.username)}
        mono
        prefix={<Icon name="terminal" size={14} />}
        value={draft.username}
        onChange={(event) => setField("username", event.target.value)}
        placeholder={t(messages.usernamePlaceholder)}
      />

      {samples && (
        <div className="flex items-center gap-3">
          <Switch label={t(messages.samples)} {...samples} />
          <span className="text-[12px] text-text-body">
            {t(messages.samplesHint)}
          </span>
        </div>
      )}
    </div>
  );
}
