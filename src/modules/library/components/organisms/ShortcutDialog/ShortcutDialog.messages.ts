import { itemMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  dialog: itemMessages.shortcuts,
  about: message(
    "Opens the game through Vee, with this icon. If the name or the icon changes here, the shortcut changes too.",
    "Abre o jogo pelo Vee, com este ícone. Se o nome ou o ícone mudar aqui, o atalho muda junto.",
  ),
  cannotOpen: message(
    "This game cannot be played now, so a shortcut only shows why.",
    "Este jogo não abre agora, então o atalho só mostra o motivo.",
  ),
  loading: message("Looking for shortcuts", "Procurando atalhos"),
  desktop: message("Desktop", "Área de trabalho"),
  desktopHint: message(
    "An icon on the Windows desktop",
    "Um ícone na área de trabalho do Windows",
  ),
  startMenu: message("Start menu", "Menu Iniciar"),
  startMenuHint: message(
    "In the list of apps and in the search. To pin it there, right-click it and choose Pin to Start.",
    "Na lista de apps e na busca. Para fixar lá, clique com o botão direito e escolha Fixar em Iniciar.",
  ),
  taskbar: message("Taskbar", "Barra de tarefas"),
  taskbarHint: message(
    "Windows asks if you allow it. It also adds a Start menu shortcut.",
    "O Windows pergunta se você deixa. Também cria o atalho do menu Iniciar.",
  ),
  pinnedHint: message(
    "It is pinned. To take it out, right-click it on the taskbar.",
    "Está fixado. Para tirar, clique com o botão direito nele na barra.",
  ),
  pin: message("Pin", "Fixar"),
  pinToTaskbar: message("Pin to taskbar", "Fixar na barra de tarefas"),
  pinned: message("Pinned", "Fixado"),
  waiting: message(
    "Waiting for Windows. If it asks, answer it.",
    "Esperando o Windows. Se ele perguntar, responda.",
  ),
  notPinned: message(
    "Windows did not pin it. If you did not say no, pin it by hand: find the game in the Start menu, right-click it and choose Pin to taskbar.",
    "O Windows não fixou. Se você não recusou, fixe à mão: ache o jogo no menu Iniciar, clique com o botão direito e escolha Fixar na barra de tarefas.",
  ),
  unavailable: message(
    "Windows did not ask. The shortcut is in the Start menu: find the game there, right-click it and choose Pin to taskbar.",
    "O Windows não abriu a pergunta. O atalho está no menu Iniciar: ache o jogo lá, clique com o botão direito e escolha Fixar na barra de tarefas.",
  ),
  tryAgain: message("Try again", "Tentar de novo"),
};
