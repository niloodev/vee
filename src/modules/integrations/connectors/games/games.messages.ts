import { formatMinutes } from "@/modules/library/library.utils";
import { STATUS_LABELS } from "@/shared/components/atoms";
import { message } from "@/shared/i18n";

export const stateLabel = (isInstalled: boolean, minutes: number) => {
  const state = STATUS_LABELS[isInstalled ? "installed" : "uninstalled"];
  if (minutes === 0) return state;
  const time = formatMinutes(minutes);
  return message(`${state.en} · ${time}`, `${state["pt-BR"]} · ${time}`);
};
