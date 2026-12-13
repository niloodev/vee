import { Logo } from "@niloodev/frog-ui";

import { PlayMark } from "@/shared/components/atoms";

import {
  FeatureList,
  LanguageSelect,
} from "@/modules/account/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./WelcomeIntro.messages";
import { FEATURES } from "../../WelcomeModal.constants";
import type { WelcomeIntroProps } from "../../WelcomeModal.types";

export function WelcomeIntro(props: WelcomeIntroProps) {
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
      <FeatureList items={FEATURES} />
      <div className="w-[240px] text-left">
        <LanguageSelect {...props} />
      </div>
    </div>
  );
}
