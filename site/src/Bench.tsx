import {
  BootLog,
  Button,
  Card,
  CheckIcon,
  Cover,
  Heading,
  PlayIcon,
  Switch,
  Text,
  Textarea,
} from "@niloodev/frog-ui";
import { Gamepad2, Globe, ImageIcon, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cover, type CoverId, DUNE_COVERS } from "./covers";
import { say } from "./language";
import { Score } from "./Score";
import { PLACES } from "./site";

const LINKS = [
  {
    id: "update",
    name: say("Look for a new version", "Procurar versão nova"),
    when: say("On launch and once a day", "Ao abrir e uma vez por dia"),
    host: "github.com",
    sent: say("nothing of yours", "nada seu"),
    start: true,
  },
  {
    id: "covers",
    name: say("Search for a cover", "Buscar uma capa"),
    when: say("Only when you click", "Só quando você clica"),
    host: "steam, tmdb, tvmaze...",
    sent: say("only the title", "só o título"),
  },
  {
    id: "stremio",
    name: say("Connect Stremio", "Conectar o Stremio"),
    when: say("Only if you want to", "Só se você quiser"),
    host: say("stremio and your addons", "stremio e seus addons"),
    sent: say("read only", "só leitura"),
  },
  {
    id: "steam",
    name: say("Sign in to Steam", "Entrar na Steam"),
    when: say("Only if you want to", "Só se você quiser"),
    host: "steampowered.com",
    sent: say("read only", "só leitura"),
  },
  {
    id: "recomp",
    name: say("Connect RecompLauncher", "Conectar o RecompLauncher"),
    when: say("Only if you want to", "Só se você quiser"),
    host: "recompstore.com",
    sent: say("only the covers", "só as capas"),
  },
];
function Wire() {
  const [on, setOn] = useState(["update"]);
  const open = LINKS.filter(({ id }) => on.includes(id));
  return (
    <Card
      title={say(
        "Nothing leaves without you knowing",
        "Nada sai sem você saber",
      )}
      description={say(
        "There is no Vee account and no server of ours: your library is a file on your computer. Flip the switches to see what goes through the internet.",
        "Não existe conta do Vee nem servidor nosso: a sua biblioteca é um arquivo no seu computador. Ligue e desligue para ver o que passa pela internet.",
      )}
      icon={<Globe size="1em" />}
      tone="accent"
      className="bench__wide"
    >
      <div className="wire">
        <div className="wire__screen" aria-live="polite">
          <span className="wire__home">
            {say("your computer", "seu computador")}
          </span>
          {open.map(({ id, host, sent }) => (
            <span key={id} className="wire__line">
              <b>{host}</b>
              <i aria-hidden="true" />
              <span>{sent}</span>
            </span>
          ))}
          {!open.length && (
            <span>
              {say(
                "Complete silence. Vee keeps working.",
                "Silêncio total. O Vee continua funcionando.",
              )}
            </span>
          )}
          <span className="wire__spy">
            <b>{say("trackers", "rastreadores")}</b>
            <i aria-hidden="true" />
            <span>{say("there are none", "não existem")}</span>
          </span>
        </div>
        <div className="wire__switches">
          {LINKS.map(({ id, name, when }) => (
            <Switch
              key={id}
              side="end"
              label={name}
              description={when}
              checked={on.includes(id)}
              onCheckedChange={(checked) =>
                setOn((now) =>
                  checked ? [...now, id] : now.filter((it) => it !== id),
                )
              }
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

function Capes() {
  const [chosen, setChosen] = useState(0);
  return (
    <Card
      title={say("Any cover you like", "A capa que você quiser")}
      description={say(
        "Vee searches and you choose. You can also paste an image or use your own.",
        "O Vee busca e você escolhe. Também dá para colar uma imagem ou usar a sua.",
      )}
      icon={<ImageIcon size="1em" />}
      className="bench__lead"
    >
      <div className="capes">
        <Cover
          title={say("Dune", "Duna")}
          src={DUNE_COVERS[chosen]}
          glow
          loading="eager"
        />
        <div className="capes__side">
          <div
            className="capes__options"
            role="group"
            aria-label={say("Covers of Dune", "Capas de Duna")}
          >
            {DUNE_COVERS.map((src, index) => (
              <button
                key={index}
                type="button"
                className="pick"
                aria-pressed={index === chosen}
                aria-label={`${say("Cover", "Capa")} ${index + 1}`}
                onClick={() => setChosen(index)}
              >
                <img src={src} alt="" width={48} height={64} />
              </button>
            ))}
          </div>
          <Score defaultValue={4} />
          <Textarea
            label={say("Notes", "Anotações")}
            hint={say("Only you read them.", "Só você lê.")}
            rows={4}
            placeholder={say("Watch it loud.", "Ver com o som alto.")}
          />
        </div>
      </div>
    </Card>
  );
}

const CARTRIDGES: { id: CoverId; name: string; way: string }[] = [
  {
    id: "celeste",
    name: "Celeste",
    way: say("opening through Steam", "abrindo pela Steam"),
  },
  {
    id: "chrono",
    name: "Chrono Trigger",
    way: say("opening in your emulator", "abrindo no seu emulador"),
  },
  {
    id: "stardew",
    name: "Stardew Valley",
    way: say("opening through Steam", "abrindo pela Steam"),
  },
];
function Slot() {
  const [game, setGame] = useState(0);
  const [run, setRun] = useState(0);
  const { name, way, id } = CARTRIDGES[game];
  return (
    <Card
      title={say("Launch any game from here", "Abra qualquer jogo daqui")}
      description={say(
        "From Steam, an emulator or any program.",
        "Da Steam, de um emulador ou de qualquer programa.",
      )}
      icon={<Gamepad2 size="1em" />}
      data-accent="azure"
    >
      <div className="slot">
        <div
          className="slot__shelf"
          role="group"
          aria-label={say("Games", "Jogos")}
        >
          {CARTRIDGES.map((it, index) => (
            <button
              key={it.id}
              type="button"
              className="cartridge"
              aria-pressed={index === game}
              aria-label={it.name}
              onClick={() => {
                setGame(index);
                setRun(0);
              }}
            >
              <img src={cover(it.id)} alt="" width={48} height={64} />
            </button>
          ))}
        </div>
        <div className="slot__mouth" />
        <div className="slot__screen">
          {run ? (
            <BootLog
              key={`${id}${run}`}
              interval={320}
              lines={[
                way,
                say(
                  "noting that you played today",
                  "anotando que você jogou hoje",
                ),
                say("have fun!", "bom jogo!"),
              ]}
            />
          ) : (
            <Text size="sm">
              {name} {say("is in the console.", "está no aparelho.")}
            </Text>
          )}
        </div>
        <Button block icon={<PlayIcon />} onClick={() => setRun(run + 1)}>
          {say("Launch", "Jogar")}
        </Button>
      </div>
    </Card>
  );
}

const SAID = say(
  "I finished another episode of Severance.",
  "Terminei mais um episódio de Ruptura.",
);
function Assistant() {
  const [isSent, setIsSent] = useState(false);
  const isFirst = useRef(true);
  const end = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isFirst.current) end.current?.focus({ preventScroll: true });
    isFirst.current = false;
  }, [isSent]);
  return (
    <Card
      title={say("Your AI can log it too", "A sua IA também anota")}
      description={say(
        "Tell your assistant, and it logs it in Vee. Off by default.",
        "Conte para o seu assistente, e ele marca no Vee. Vem desligado.",
      )}
      icon={<Sparkles size="1em" />}
      data-accent="magenta"
    >
      <div className="chat">
        {isSent ? (
          <>
            <p className="chat__me">{SAID}</p>
            <p className="chat__bot" role="status">
              <CheckIcon />{" "}
              {say(
                "Logged in Vee: Severance, 5 of 9.",
                "Anotado no Vee: Ruptura, 5 de 9.",
              )}
            </p>
            <Button
              ref={end}
              size="sm"
              variant="secondary"
              onClick={() => setIsSent(false)}
            >
              {say("Again", "De novo")}
            </Button>
          </>
        ) : (
          <div className="chat__draft">
            <span>{SAID}</span>
            <Button ref={end} size="sm" onClick={() => setIsSent(true)}>
              {say("Send", "Enviar")}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export function Bench() {
  return (
    <section
      id={PLACES.details}
      className="bench"
      aria-labelledby="bench-title"
    >
      <header>
        <Heading id="bench-title" size="lg">
          {say("All yours, your way", "Tudo seu, do seu jeito")}
        </Heading>
        <Text>
          {say(
            "Play with it: it is all sample data.",
            "Mexa à vontade: é tudo de exemplo.",
          )}
        </Text>
      </header>
      <Wire />
      <Capes />
      <div className="bench__side">
        <Slot />
        <Assistant />
      </div>
    </section>
  );
}
