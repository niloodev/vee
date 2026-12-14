import { Input, Switch, Text } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { ImagePicker } from "@/shared/components/molecules";

import { profileMessages } from "@/modules/account/account.messages";
import { useText } from "@/shared/i18n";
import { AVATAR_LIMITS } from "@/shared/utils";

import { messages } from "./WelcomeProfile.messages";
import type { WelcomeStepProps } from "../../WelcomeModal.types";

export function WelcomeProfile({ draft, setField, samples }: WelcomeStepProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-[18px]">
      <Text as="p" size="sm" color="dim">
        <span aria-hidden className="text-accent-text">
          {">"}
        </span>{" "}
        {t(messages.prompt)}
      </Text>

      <ImagePicker
        label={t(profileMessages.avatar)}
        image={draft.avatar}
        onChange={(avatar) => setField("avatar", avatar)}
        limits={AVATAR_LIMITS}
        aspect={1}
        shape="circle"
        isCompact
      />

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

      {samples && (
        <Switch
          label={t(messages.samples)}
          description={t(messages.samplesHint)}
          checked={samples.checked}
          onCheckedChange={samples.onChange}
        />
      )}
    </div>
  );
}
