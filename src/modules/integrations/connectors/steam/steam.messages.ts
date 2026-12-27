import { formatMinutes } from "@/modules/library/library.utils";
import { STATUS_LABELS } from "@/shared/components/atoms";
import { message } from "@/shared/i18n";

export const messages = {
  about: message(
    "Your games, the hours and the last time you played.",
    "Seus jogos, as horas e a última vez que jogou.",
  ),
  connect: message("Connect Steam", "Conectar a Steam"),
  waiting: message(
    "Log in on the Steam window. It is the page of Steam itself: Vee does not see your password.",
    "Entre na janela da Steam. É a página da própria Steam: o Vee não vê sua senha.",
  ),
  showWindow: message("Show the window", "Mostrar a janela"),
  full: message("Log in to Steam", "Entrar na Steam"),
  fullAbout: message(
    "Vee is reading the Steam of this computer: the installed games and their hours. Log in to bring the ones that are not installed too.",
    "O Vee está lendo a Steam deste computador: os jogos instalados e as horas. Entre na conta para trazer também os que não estão instalados.",
  ),
  keyLogIn: (account: string) =>
    message(
      `Open the page and log in with this account: ${account}.`,
      `Abra a página e entre com esta conta: ${account}.`,
    ),
  keyDomain: message(
    "If it asks for a domain name, write localhost, and accept the terms. Steam may ask you to confirm on your phone.",
    "Se pedir um nome de domínio, escreva localhost, e aceite os termos. A Steam pode pedir para confirmar no celular.",
  ),
  keyCopy: message(
    "Copy the key, with 32 letters and numbers, and paste it below.",
    "Copie a chave, de 32 letras e números, e cole abaixo.",
  ),
  open: message("Open in Steam", "Abrir na Steam"),
  state: (isInstalled: boolean, minutes: number) => {
    const state = STATUS_LABELS[isInstalled ? "installed" : "uninstalled"];
    if (minutes === 0) return state;
    const time = formatMinutes(minutes);
    return message(`${state.en} · ${time}`, `${state["pt-BR"]} · ${time}`);
  },
};
