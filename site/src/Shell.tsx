import { Terminal, type TerminalLine, Window } from "@niloodev/frog-ui";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { NAMES, PHOSPHORS, useAppearance } from "./appearance";
import { say } from "./language";
import { goTo, PLACES, SIZE } from "./site";

type Reply = [TerminalLine["kind"], ReactNode][];
const COLORS = Object.values(NAMES).join(", ");
const HELP: Reply = [
  [
    "output",
    say(
      "media, games   changes the side of vee",
      "midia, jogos   troca o lado do vee",
    ),
  ],
  ["output", `${say("color <name>  ", "cor <nome>    ")} ${COLORS}`],
  [
    "output",
    say(
      "open app       goes to the demo",
      "abrir app      leva até a demonstração",
    ),
  ],
  [
    "output",
    say(
      "download       goes to the installer",
      "baixar         leva até o instalador",
    ),
  ],
  [
    "output",
    say("clear          empties the screen", "limpar         apaga a tela"),
  ],
  [
    "output",
    say(
      "exit           closes the terminal",
      "sair           fecha o terminal",
    ),
  ],
];
const plain = (word: string) =>
  word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The hidden terminal of the site, opened by the frog in the footer. */
export function Shell() {
  const { paint, setDomain, change } = useAppearance();
  const box = useRef<HTMLDivElement>(null);
  const id = useRef(1);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: -2,
      kind: "success",
      content: say(
        "ribbit. you found the terminal of the site.",
        "croac. você achou o terminal do site.",
      ),
    },
    {
      id: -1,
      kind: "dim",
      content: say(
        "Type help and press Enter.",
        "Digite ajuda e aperte Enter.",
      ),
    },
  ]);
  useEffect(() => box.current?.querySelector("input")?.focus(), []);

  const answer = (command: string): Reply => {
    const [verb, word = ""] = plain(command).split(/\s+/);
    switch (verb) {
      case "ajuda":
      case "help":
        return HELP;
      case "media":
      case "midia":
        setDomain("media");
        return [["success", say("now in media", "agora em mídia")]];
      case "games":
      case "jogos":
        setDomain("games");
        return [["success", say("now in games", "agora em jogos")]];
      case "color":
      case "cor": {
        const color = PHOSPHORS.find((name) => plain(NAMES[name]) === word);
        if (!color)
          return [["error", `${say("choose", "escolha")}: ${COLORS}`]];
        paint(color);
        return [["success", `${say("screen", "tela")}: ${NAMES[color]}`]];
      }
      case "open":
      case "abrir":
        goTo(PLACES.app);
        return [["success", say("opening vee", "abrindo o vee")]];
      case "download":
      case "baixar":
        goTo(PLACES.download);
        return [["success", `${SIZE}, ${say("almost there", "já já chega")}`]];
      case "ribbit":
      case "croac":
        return [["success", say("ribbit. ribbit.", "croac. croac.")]];
      default:
        return [
          [
            "error",
            `${verb}: ${say("unknown. Type help.", "não conheço. Digite ajuda.")}`,
          ],
        ];
    }
  };
  const run = (command: string) => {
    if (["clear", "limpar"].includes(plain(command))) return setLines([]);
    if (["exit", "sair"].includes(plain(command)))
      return change({ terminal: false });
    const added = [["command", command] as const, ...answer(command)];
    setLines((now) => [
      ...now,
      ...added.map(([kind, content]) => ({ id: id.current++, kind, content })),
    ]);
  };
  return (
    <Window ref={box} title={say("site terminal", "terminal do site")} flush>
      <Terminal
        label={say("Site terminal", "Terminal do site")}
        commandLabel={say("Command", "Comando")}
        lines={lines}
        onCommand={run}
        maxHeight="18rem"
        className="shell"
      />
    </Window>
  );
}
