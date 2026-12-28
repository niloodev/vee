import {
  Accordion,
  AppShell,
  BootLog,
  Button,
  CopyField,
  FeaturedCard,
  GridBackground,
  Heading,
  Link,
  PosterCard,
  ProgressBar,
  Scanlines,
  Text,
  Toaster,
  Window,
} from "@niloodev/frog-ui";
import { Gamepad2, Tv } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAppearance } from "./appearance";
import { Bench } from "./Bench";
import { dimCover } from "./covers";
import { Demo } from "./Demo";
import { GetVee } from "./GetVee";
import { say } from "./language";
import { Mark } from "./Mark";
import { Night } from "./Night";
import {
  goTo,
  HASH,
  IS_BROWSER,
  NEW_TAB,
  PLACES,
  REPO,
  SIZE,
  VERSION,
} from "./site";
import { SiteActions, SiteBrand, SiteFooter } from "./SiteBar";

/** Paints one poster out of sight while the page opens. The first one costs about 150 ms, and it would show in the middle of the dive into the demo. */
const FirstPoster = () => (
  <div className="first-poster" inert aria-hidden="true">
    <PosterCard title="Vee" titleLevel={2} src={dimCover("expanse")} />
  </div>
);

function Hero({ onStart }: { onStart: () => void }) {
  const { nextPhosphor } = useAppearance();
  return (
    <section id={PLACES.start} className="hero">
      <div className="hero__sign">
        <button
          type="button"
          className="hero__frog"
          aria-label={say(
            "Change the color of the page",
            "Mudar a cor da página",
          )}
          onClick={nextPhosphor}
        >
          <Mark size="100%" gaze />
        </button>
        <span aria-hidden="true">
          VEE<i>_</i>
        </span>
      </div>
      <div className="hero__row">
        <div className="hero__copy">
          <Heading level={1} size="xl">
            {say(
              "Remember which episode you are on.",
              "Lembre em que episódio você parou.",
            )}
          </Heading>
          <Text size="lg" color="strong">
            {say(
              "Vee is a Windows app that keeps track of everything you watch and play and launches your games from one place. With Steam and Stremio connected, it logs your progress by itself.",
              "O Vee é um app para Windows que guarda tudo o que você assiste e joga e abre os seus jogos de um lugar só. Com a Steam e o Stremio conectados, ele anota o progresso sozinho.",
            )}
          </Text>
          <div className="hero__actions">
            <GetVee onStart={onStart} />
            <Button
              href={`#${PLACES.night}`}
              lettering="pixel"
              size="lg"
              variant="outline"
            >
              {say("See a night", "Ver uma noite")}
            </Button>
          </div>
          <Text size="sm">
            {say(
              `Free and open source. Windows 10 and 11, ${SIZE}, no account needed.`,
              `Grátis e de código aberto. Windows 10 e 11, ${SIZE}, sem criar conta.`,
            )}
          </Text>
        </div>
        <Window
          title={say("~/vee/continue", "~/vee/continuar")}
          className="hero__app"
        >
          <div className="hero__cards">
            <FeaturedCard
              title="The Expanse"
              titleLevel={2}
              kind={say("Series", "Série")}
              icon={<Tv size="1em" />}
              caption={say("Next: 9 of 24", "Próximo: 9 de 24")}
              src={dimCover("expanse")}
              onSelect={() => goTo(PLACES.app)}
            >
              <ProgressBar
                variant="bar"
                aria-label={say(
                  "Progress of The Expanse",
                  "Progresso de The Expanse",
                )}
                value={8}
                max={24}
                valueText="8/24 eps"
              />
            </FeaturedCard>
            <FeaturedCard
              title="Celeste"
              titleLevel={2}
              kind="PC"
              icon={<Gamepad2 size="1em" />}
              caption={say("Last played: today", "Última vez: hoje")}
              src={dimCover("celeste")}
              data-accent="azure"
              onSelect={() => goTo(PLACES.app)}
            >
              <Text size="sm">{say("12 h played", "12 h de jogo")}</Text>
            </FeaturedCard>
          </div>
        </Window>
      </div>
      {IS_BROWSER && <FirstPoster />}
    </section>
  );
}

type Moment = "warned" | "opened" | "refused" | "done";
function Rehearsal() {
  const [moment, setMoment] = useState<Moment>("warned");
  const body = useRef<HTMLDivElement>(null);
  const isFirst = useRef(true);
  useEffect(() => {
    if (!isFirst.current) body.current?.focus({ preventScroll: true });
    isFirst.current = false;
  }, [moment]);
  return (
    <Window
      title={say(
        "rehearsal: the Windows warning",
        "ensaio: o aviso do Windows",
      )}
      active
      className="rehearsal"
    >
      <div
        className="rehearsal__body"
        ref={body}
        tabIndex={-1}
        aria-live="polite"
      >
        {moment === "done" ? (
          <>
            <Heading level={3} size="md">
              {say("Done, that is all.", "Pronto, é só isso.")}
            </Heading>
            <BootLog
              interval={260}
              lines={[
                say("opening the installer", "abrindo o instalador"),
                `${say("copying", "copiando")} ${SIZE}`,
                say("creating your library", "criando a sua biblioteca"),
                say("vee ready", "vee pronto"),
              ]}
            />
            <div className="rehearsal__end">
              <Button variant="secondary" onClick={() => setMoment("warned")}>
                {say("Rehearse again", "Ensaiar de novo")}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Heading level={3} size="md">
              {say(
                "Windows protected your PC",
                "O Windows protegeu o computador",
              )}
            </Heading>
            {moment === "refused" ? (
              <Text>
                {say(
                  "No problem, nothing was opened. If you want to go on, click More info.",
                  "Sem problema, nada foi aberto. Se quiser continuar, clique em Mais informações.",
                )}
              </Text>
            ) : (
              <Text>
                {say(
                  "The warning shows up because Vee does not have the paid certificate that Windows uses to recognize new programs yet.",
                  "O aviso aparece porque o Vee ainda não tem o certificado pago que o Windows usa para reconhecer programas novos.",
                )}
              </Text>
            )}
            {moment === "opened" ? (
              <Text size="sm">
                {say("App", "Aplicativo")}: Vee_{VERSION}_x64-setup.exe
                <br />
                {say(
                  "Publisher: Unknown publisher (that is the missing certificate)",
                  "Fornecedor: Fornecedor desconhecido (é o certificado que falta)",
                )}
              </Text>
            ) : (
              <button
                type="button"
                className="rehearsal__more"
                onClick={() => setMoment("opened")}
              >
                {say("More info", "Mais informações")}
              </button>
            )}
            <div className="rehearsal__end">
              {moment === "opened" && (
                <Button onClick={() => setMoment("done")}>
                  {say("Run anyway", "Executar assim mesmo")}
                </Button>
              )}
              <Button variant="secondary" onClick={() => setMoment("refused")}>
                {say("Don't run", "Não executar")}
              </Button>
            </div>
          </>
        )}
      </div>
    </Window>
  );
}

const IDS = Object.values(PLACES);
function usePlace() {
  const [place, setPlace] = useState(PLACES.start);
  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((it) => it.isIntersecting && setPlace(it.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    IDS.forEach((id) => watcher.observe(document.getElementById(id)!));
    const follow = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1) ?? "";
      if (!IDS.includes(id) || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      goTo(id);
    };
    document.addEventListener("click", follow);
    return () => {
      watcher.disconnect();
      document.removeEventListener("click", follow);
    };
  }, []);
  return place === PLACES.start ? "" : `/${place}`;
}

export function Page() {
  const { domain, setDomain, scanlines } = useAppearance();
  const [isStarted, setIsStarted] = useState(false);
  const place = usePlace();
  const start = () => setIsStarted(true);
  return (
    <>
      <GridBackground fixed interactive fade />
      <AppShell
        className="site"
        brand={<SiteBrand />}
        title={`vee@local: ~${place}`}
        actions={<SiteActions isPastHero={place !== ""} />}
        footer={<SiteFooter />}
        skipLabel={say("Skip to the content", "Ir para o conteúdo")}
      >
        <Hero onStart={start} />
        <Night />
        <section id="app" className="app" aria-labelledby="app-title">
          <Demo domain={domain} onDomain={setDomain} />
          <div className="app__after">
            <div>
              <Heading id="app-title" size="lg">
                {say("You are inside Vee", "Você está dentro do Vee")}
              </Heading>
              <Text>
                {say(
                  "Finish an episode, launch a game, switch sides. It is all sample data.",
                  "Conclua um episódio, abra um jogo, troque de lado. Os dados são de exemplo.",
                )}
              </Text>
            </div>
            <GetVee onStart={start} />
          </div>
        </section>
        <Bench />
        <section
          id={PLACES.download}
          className="get"
          aria-labelledby="get-title"
        >
          <div className="get__main">
            <Heading id="get-title" size="lg">
              {isStarted
                ? say("Vee is downloading.", "O Vee está baixando.")
                : say(
                    "Your library starts today.",
                    "Sua biblioteca começa hoje.",
                  )}
            </Heading>
            <Text size="lg">
              {isStarted
                ? say(
                    "Meanwhile, see the warning Windows will show. It takes two clicks.",
                    "Enquanto isso, veja o aviso que o Windows vai mostrar. São dois cliques.",
                  )
                : say(
                    "During setup, Windows will show a warning. Rehearse here first: it takes two clicks.",
                    "Na instalação, o Windows vai mostrar um aviso. Ensaie aqui antes: são dois cliques.",
                  )}
            </Text>
            <GetVee onStart={start} />
            <Text size="sm">
              {say(
                "If the browser holds the file back, choose Keep.",
                "Se o navegador segurar o arquivo, escolha Manter.",
              )}
            </Text>
            <Text size="sm">
              {say("Version", "Versão")} {VERSION}, {SIZE}.{" "}
              <Link
                href={`${REPO}/releases/tag/v${VERSION}`}
                external
                newTabLabel={NEW_TAB}
              >
                {say("What is new", "O que há de novo")}
              </Link>
            </Text>
          </div>
          <Rehearsal />
        </section>
        <section
          id={PLACES.questions}
          className="asks"
          aria-labelledby="asks-title"
        >
          <Heading id="asks-title" size="lg">
            {say("Before you download", "Antes de baixar")}
          </Heading>
          <Accordion
            titleLevel={3}
            items={[
              {
                id: "netflix",
                title: say(
                  "What about what I watch on Netflix?",
                  "E o que eu vejo na Netflix?",
                ),
                content: say(
                  "It goes in by hand, like everything that is not from Steam or Stremio: you add the title once and finish each episode with one click.",
                  "Entra à mão, como tudo o que não é da Steam nem do Stremio: você adiciona o título uma vez e conclui cada episódio com um clique.",
                ),
              },
              {
                id: "accounts",
                title: say(
                  "Do I need Steam or Stremio?",
                  "Preciso ter Steam ou Stremio?",
                ),
                content: say(
                  "No. If you connect them, Vee only reads: it changes nothing in your accounts and never sees your password.",
                  "Não. Se conectar, o Vee só lê: não muda nada nas suas contas nem vê a sua senha.",
                ),
              },
              {
                id: "data",
                title: say("Where is my data?", "Onde ficam os meus dados?"),
                content: say(
                  "In a file on your computer. It stays there if you uninstall Vee, unless you ask to delete it, and you can take everything to another computer in one file.",
                  "Num arquivo no seu computador. Eles continuam lá se você desinstalar o Vee, a não ser que você peça para apagar, e dá para levar tudo num arquivo para outro computador.",
                ),
              },
              {
                id: "mac",
                title: say(
                  "Does it work on Mac, Linux or a phone?",
                  "Funciona no Mac, no Linux ou no celular?",
                ),
                content: say(
                  "No. For now, Vee is only for Windows.",
                  "Não. Por enquanto, o Vee é só para Windows.",
                ),
              },
              {
                id: "update",
                title: say(
                  "How do I get the next versions?",
                  "Como recebo as próximas versões?",
                ),
                content: say(
                  "Vee tells you when a new version is out and shows what changed. It only downloads if you accept.",
                  "O Vee avisa quando sai uma versão nova e mostra o que mudou. Só baixa se você aceitar.",
                ),
              },
              {
                id: "check",
                title: say(
                  "How do I check that I have the right file?",
                  "Como confiro se o arquivo é o certo?",
                ),
                content: (
                  <>
                    <Text>
                      {say("In PowerShell, run", "No PowerShell, rode")}{" "}
                      <code>Get-FileHash</code>{" "}
                      {say(
                        "on the file and compare it with this code:",
                        "no arquivo e compare com este código:",
                      )}
                    </Text>
                    <CopyField
                      aria-label={say(
                        "SHA-256 of the installer",
                        "SHA-256 do instalador",
                      )}
                      value={HASH}
                      copyLabel={say("Copy", "Copiar")}
                      copiedLabel={say("Copied", "Copiado")}
                      failedLabel={say("Select and copy", "Selecione e copie")}
                    />
                  </>
                ),
              },
              {
                id: "code",
                title: say("Can I see the code?", "Posso ver o código?"),
                content: (
                  <>
                    {say("Yes. It is all", "Pode. Está todo")}{" "}
                    <Link href={REPO} external newTabLabel={NEW_TAB}>
                      {say("on GitHub", "no GitHub")}
                    </Link>
                    {say(", under the MIT license.", ", com licença MIT.")}
                  </>
                ),
              },
            ]}
          />
        </section>
      </AppShell>
      <Toaster
        label={say("Notices", "Avisos")}
        dismissLabel={say("Close", "Fechar")}
      />
      {scanlines && <Scanlines fixed vignette />}
    </>
  );
}
