import { Button, List, Logo } from "@niloodev/frog-ui";

import { Icon, PlayMark } from "@/shared/components/atoms";

import { LanguageSelect } from "@/modules/account/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./WelcomeIntro.messages";
import { FEATURES } from "../../WelcomeModal.constants";
import type { WelcomeIntroProps } from "../../WelcomeModal.types";

export function WelcomeIntro({ onRestore, ...language }: WelcomeIntroProps) {
  const t = useText();

  return (
    <div className="flex flex-col items-center gap-[18px] text-center">
      <Logo
        name="VEE"
        mark={<PlayMark size={32} animated />}
        size="lg"
        cursor
      />
      <h1 className="font-pixel text-[38px] leading-none tracking-tight text-text-strong">
        {t(messages.title)}
      </h1>
      <p className="max-w-[360px] text-[13px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>
      <List
        marker="none"
        className="text-left"
        items={FEATURES.map((feature) => ({
          id: feature.icon,
          content: (
            <span className="flex items-center gap-2.5">
              <Icon
                name={feature.icon}
                size={14}
                className="text-accent-text"
              />
              {t(feature.text)}
            </span>
          ),
        }))}
      />
      <div className="w-[240px] text-left">
        <LanguageSelect {...language} />
      </div>
      {onRestore && (
        <Button
          variant="ghost"
          size="sm"
          icon={<Icon name="undo" size={14} />}
          onClick={onRestore}
        >
          {t(messages.restore)}
        </Button>
      )}
    </div>
  );
}
