import {
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ClockIcon,
  Cover,
  FeaturedCard,
  Grid,
  Heading,
  NavList,
  PlayIcon,
  PosterCard,
  ProgressBar,
  SectionHead,
  SegmentedControl,
  StatTile,
  StatusDot,
  Tag,
  Text,
  toast,
  Window,
} from "@niloodev/frog-ui";
import {
  Bookmark,
  Clapperboard,
  Gamepad2,
  HardDrive,
  Layers,
  LayoutGrid,
  Mic,
  Star,
  Tv,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAppearance } from "./appearance";
import { cover, type CoverId, dimCover } from "./covers";
import { say } from "./language";
import { Score } from "./Score";
import { decimal } from "./site";

export type Domain = "media" | "games";
type Tone = "accent" | "info" | "highlight" | "warning";
interface Title {
  id: CoverId;
  name: string;
  kind: string;
  tone: Tone;
  year: number;
  about: string;
  genres: string[];
  rating: number;
  status: string;
  value: number;
  total: number;
  length: number;
  minute: number;
}
interface Game {
  id: CoverId;
  name: string;
  color: string;
  platform: string;
  genres: string[];
  hours: string;
  last: string;
  installed: boolean;
  about: string;
  rating: number;
}

const SERIES = say("Series", "Série");
const FILM = say("Film", "Filme");
const VIDEOS = say("Video series", "Série de vídeos");
const ICONS: Record<string, typeof Tv> = {
  [SERIES]: Tv,
  [FILM]: Clapperboard,
  Podcast: Mic,
  [VIDEOS]: Layers,
};
const TITLES: Title[] = [
  {
    id: "expanse",
    name: "The Expanse",
    kind: SERIES,
    tone: "accent",
    year: 2015,
    about: say(
      "A detective and the crew of a ship unravel a conspiracy that threatens the solar system.",
      "Um detetive e a tripulação de uma nave desvendam uma conspiração que ameaça o sistema solar.",
    ),
    genres: [say("Science fiction", "Ficção científica"), "Drama"],
    rating: 5,
    status: "watching",
    value: 8,
    total: 24,
    length: 45,
    minute: 0,
  },
  {
    id: "severance",
    name: say("Severance", "Ruptura"),
    kind: SERIES,
    tone: "accent",
    year: 2022,
    about: say(
      "Employees split their work memories from their home memories.",
      "Funcionários separam as memórias do trabalho das memórias de casa.",
    ),
    genres: [say("Thriller", "Suspense"), "Drama"],
    rating: 5,
    status: "watching",
    value: 4,
    total: 9,
    length: 50,
    minute: 0,
  },
  {
    id: "darknet",
    name: "Darknet Diaries",
    kind: "Podcast",
    tone: "highlight",
    year: 2017,
    about: say(
      "True stories from the dark side of the internet.",
      "Histórias reais do lado escuro da internet.",
    ),
    genres: [say("Technology", "Tecnologia")],
    rating: 4,
    status: "watching",
    value: 142,
    total: 0,
    length: 60,
    minute: 0,
  },
  {
    id: "dune",
    name: say("Dune", "Duna"),
    kind: FILM,
    tone: "info",
    year: 2021,
    about: say(
      "A family takes control of the most dangerous planet in the universe.",
      "Uma família assume o controle do planeta mais perigoso do universo.",
    ),
    genres: [say("Science fiction", "Ficção científica")],
    rating: 0,
    status: "backlog",
    value: 0,
    total: 155,
    length: 0,
    minute: 0,
  },
  {
    id: "reactor",
    name: "Chernobyl",
    kind: SERIES,
    tone: "accent",
    year: 2019,
    about: say(
      "The nuclear accident of 1986 and the people who lived it.",
      "O acidente nuclear de 1986, contado por quem estava lá.",
    ),
    genres: ["Drama", say("History", "História")],
    rating: 5,
    status: "completed",
    value: 5,
    total: 5,
    length: 65,
    minute: 0,
  },
  {
    id: "cosmos",
    name: "Cosmos",
    kind: VIDEOS,
    tone: "warning",
    year: 1980,
    about: say(
      "A journey through the universe, from the atom to the galaxies.",
      "Uma viagem pelo universo, do átomo às galáxias.",
    ),
    genres: [say("Science", "Ciência")],
    rating: 4,
    status: "backlog",
    value: 0,
    total: 13,
    length: 60,
    minute: 0,
  },
];
const GAMES: Game[] = [
  {
    id: "celeste",
    name: "Celeste",
    color: "#e07ba8",
    platform: "PC",
    genres: [say("Platformer", "Plataforma"), "Indie"],
    hours: "12 h",
    last: say("today", "hoje"),
    installed: true,
    about: say(
      "Help Madeline climb the mountain, one jump at a time.",
      "Ajude Madeline a subir a montanha, um pulo de cada vez.",
    ),
    rating: 5,
  },
  {
    id: "hollow",
    name: "Hollow Knight",
    color: "#5cc8e8",
    platform: "PC",
    genres: ["Metroidvania", say("Action", "Ação")],
    hours: "31 h",
    last: say("yesterday", "ontem"),
    installed: true,
    about: say(
      "Explore the ruins of a kingdom of insects.",
      "Explore as ruínas de um reino de insetos.",
    ),
    rating: 5,
  },
  {
    id: "chrono",
    name: "Chrono Trigger",
    color: "#f5c451",
    platform: "SNES",
    genres: ["RPG", say("Adventure", "Aventura")],
    hours: "",
    last: say("6 days ago", "há 6 dias"),
    installed: true,
    about: say(
      "Travel through time to save the future. Opens right in your emulator.",
      "Viaje no tempo para salvar o futuro. Abre direto no seu emulador.",
    ),
    rating: 5,
  },
  {
    id: "stardew",
    name: "Stardew Valley",
    color: "#5cb35a",
    platform: "PC",
    genres: [say("Simulation", "Simulação")],
    hours: "86 h",
    last: say("20 days ago", "há 20 dias"),
    installed: true,
    about: say(
      "Inherit your grandfather's farm and start over in the country.",
      "Herde a fazenda do seu avô e recomece a vida no campo.",
    ),
    rating: 4,
  },
  {
    id: "hades",
    name: "Hades",
    color: "#ff7a30",
    platform: "PC",
    genres: [say("Action", "Ação"), "Roguelike"],
    hours: "44 h",
    last: say("2 months ago", "há 2 meses"),
    installed: false,
    about: say(
      "Escape the underworld, as many times as it takes.",
      "Fuja do submundo, quantas vezes for preciso.",
    ),
    rating: 4,
  },
  {
    id: "wilds",
    name: "Outer Wilds",
    color: "#3a9a8a",
    platform: "PC",
    genres: [say("Exploration", "Exploração")],
    hours: "9 h",
    last: say("3 months ago", "há 3 meses"),
    installed: false,
    about: say(
      "A solar system stuck in a 22-minute loop.",
      "Um sistema solar preso num ciclo de 22 minutos.",
    ),
    rating: 5,
  },
];

const TABS = {
  media: [
    ["library", say("Library", "Biblioteca"), LayoutGrid],
    ["watching", say("Watching", "Assistindo"), PlayIcon],
    ["backlog", say("Backlog", "Na fila"), Bookmark],
    ["completed", say("Completed", "Concluídos"), CheckIcon],
  ],
  games: [
    ["library", say("Library", "Biblioteca"), LayoutGrid],
    ["installed", say("Installed", "Instalados"), HardDrive],
    ["uninstalled", say("Not installed", "Não instalados"), Gamepad2],
  ],
} as const;
export const DOMAINS = [
  { value: "media" as const, label: say("Media", "Mídia"), icon: <PlayIcon /> },
  {
    value: "games" as const,
    label: say("Games", "Jogos"),
    icon: <Gamepad2 size="1em" />,
  },
];

const average = (ratings: number[]) => {
  const given = ratings.filter((rating) => rating > 0);
  const sum = given.reduce((all, rating) => all + rating, 0);
  return given.length ? decimal(sum / given.length) : "0";
};
const unit = (title: Title) => (title.kind === FILM ? "min" : "eps");
const soFar = ({ value }: Title) =>
  `${value} eps ${say("so far", "até agora")}`;
const caption = (title: Title) =>
  title.total
    ? say(
        `Next: ${title.value + 1} of ${title.total}`,
        `Próximo: ${title.value + 1} de ${title.total}`,
      )
    : soFar(title);

export function Demo({
  domain,
  onDomain,
}: {
  domain: Domain;
  onDomain: (domain: Domain) => void;
}) {
  const [tab, setTab] = useState("library");
  const [openId, setOpenId] = useState<string | null>(null);
  const [titles, setTitles] = useState(TITLES);
  const [games, setGames] = useState(GAMES);
  const [minutes, setMinutes] = useState(1122);
  const [shownDomain, setShownDomain] = useState(domain);
  const { still } = useAppearance();
  const main = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  if (shownDomain !== domain) {
    setShownDomain(domain);
    setOpenId(null);
    setTab("library");
  }

  const tabs = TABS[domain];
  const inTab = (id: string, name: string) =>
    name === "library" ||
    (domain === "media"
      ? titles.find((t) => t.id === id)?.status === name
      : games.find((g) => g.id === id)?.installed === (name === "installed"));
  const all = domain === "media" ? titles : games;
  const count = (name: string) =>
    all.filter((item) => inTab(item.id, name)).length;

  const open = (id: string | null) => {
    focusNext.current = id ? "[data-back]" : `[data-item="${openId}"] button`;
    setOpenId(id);
  };
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (!target) return;
    const frame = main.current?.closest(".demo");
    if (openId && frame && frame.getBoundingClientRect().top < 0)
      frame.scrollIntoView({ behavior: "instant" });
    main.current
      ?.querySelector<HTMLElement>(target)
      ?.focus({ preventScroll: Boolean(openId) });
  }, [openId]);

  const pickTab = (id: string) => {
    setOpenId(null);
    setTab(id);
  };
  const change = (id: string, to: (title: Title) => Title, spent: number) => {
    setTitles((list) =>
      list.map((title) => (title.id === id ? to(title) : title)),
    );
    setMinutes((now) => Math.max(0, now + spent));
  };
  const rate = (id: string, rating: number) => {
    const apply = <T extends { id: string; rating: number }>(list: T[]) =>
      list.map((item) => (item.id === id ? { ...item, rating } : item));
    setTitles(apply);
    setGames(apply);
  };
  const launch = (game: Game) =>
    toast({
      title: say("This is only the demo", "Aqui é só a demonstração"),
      description: say(
        `With vee installed, ${game.name} would open now.`,
        `No vee instalado, ${game.name} abriria agora.`,
      ),
    });

  const title = titles.find((item) => item.id === openId);
  const game = games.find((item) => item.id === openId);

  return (
    <Window
      flush
      active
      className="demo"
      id="app-window"
      title={`~/vee/${domain}/${openId ?? tab}`}
      titlebarProps={{ dots: true }}
      aside={
        <>
          <StatusDot tone="accent" live={!still} />
          <span>
            {say("Demo: go ahead and click", "Demonstração: pode clicar")}
          </span>
        </>
      }
    >
      <div className="demo__frame">
        <div className="demo__side">
          <SegmentedControl
            label={say("Media or games", "Mídia ou jogos")}
            items={DOMAINS}
            value={domain}
            onValueChange={onDomain}
            block
          />
          <NavList
            className="demo__nav"
            label={say("Library of the demo", "Biblioteca da demonstração")}
            activeId={tab}
            onSelect={pickTab}
            sections={[
              {
                items: tabs.map(([id, label, Icon]) => ({
                  id,
                  label,
                  icon: <Icon width="1em" height="1em" />,
                  count: count(id),
                })),
              },
            ]}
          />
          <SegmentedControl
            className="demo__tabs"
            label={say("Filter the library", "Filtrar a biblioteca")}
            variant="chips"
            size="sm"
            items={tabs.map(([value, label]) => ({
              value: value as string,
              label,
            }))}
            value={tab}
            onValueChange={pickTab}
          />
        </div>
        <div className="demo__main" ref={main}>
          {title ? (
            <TitlePage
              key={title.id}
              title={title}
              onBack={() => open(null)}
              onChange={change}
              onRate={(rating) => rate(title.id, rating)}
            />
          ) : game ? (
            <GamePage
              game={game}
              onBack={() => open(null)}
              onLaunch={() => launch(game)}
              onRate={(rating) => rate(game.id, rating)}
            />
          ) : (
            <>
              <div>
                <Heading level={3} size="lg">
                  {tab === "library"
                    ? domain === "media"
                      ? say("The library", "A biblioteca")
                      : say("Game library", "Biblioteca de jogos")
                    : tabs.find(([id]) => id === tab)?.[1]}
                </Heading>
                <Text color="dim">
                  {count(tab)}{" "}
                  {domain === "media"
                    ? say("sample titles", "títulos de exemplo")
                    : say("sample games", "jogos de exemplo")}
                </Text>
              </div>
              {tab === "library" && (
                <>
                  <Grid min="9rem" columns={4} gap={3}>
                    {domain === "media" ? (
                      <>
                        <StatTile
                          label={say("Now watching", "Assistindo agora")}
                          value={count("watching")}
                          icon={<PlayIcon />}
                        />
                        <StatTile
                          label={say("Hours this month", "Horas neste mês")}
                          value={decimal(minutes / 60)}
                          unit="h"
                          icon={<ClockIcon />}
                          tone="info"
                        />
                        <StatTile
                          label={say("Completed", "Concluídos")}
                          value={count("completed")}
                          icon={<CheckIcon />}
                          tone="highlight"
                        />
                        <StatTile
                          label={say("Avg rating", "Nota média")}
                          value={average(titles.map((t) => t.rating))}
                          unit="/5"
                          icon={<Star size="1em" />}
                          tone="warning"
                        />
                      </>
                    ) : (
                      <>
                        <StatTile
                          label={say("Installed", "Instalados")}
                          value={count("installed")}
                          icon={<HardDrive size="1em" />}
                        />
                        <StatTile
                          label={say("Genres", "Gêneros")}
                          value={9}
                          icon={<Layers size="1em" />}
                          tone="info"
                        />
                        <StatTile
                          label={say("Not installed", "Não instalados")}
                          value={count("uninstalled")}
                          icon={<Gamepad2 size="1em" />}
                          tone="highlight"
                        />
                        <StatTile
                          label={say("Avg rating", "Nota média")}
                          value={average(games.map((g) => g.rating))}
                          unit="/5"
                          icon={<Star size="1em" />}
                          tone="warning"
                        />
                      </>
                    )}
                  </Grid>
                  <SectionHead
                    level={4}
                    icon={<Zap size="1em" />}
                    title={
                      domain === "media"
                        ? say("Continue watching", "Continuar assistindo")
                        : say("Jump back in", "Voltar a jogar")
                    }
                  />
                  <Grid
                    min="15rem"
                    columns={3}
                    gap={3}
                    className="demo__featured"
                  >
                    {domain === "media"
                      ? titles
                          .filter((t) => t.status === "watching")
                          .slice(0, 3)
                          .map((t) => {
                            const Icon = ICONS[t.kind];
                            return (
                              <FeaturedCard
                                key={t.id}
                                data-item={t.id}
                                titleLevel={5}
                                title={t.name}
                                src={dimCover(t.id)}
                                tone={t.tone}
                                kind={t.kind}
                                icon={<Icon size="1em" />}
                                caption={caption(t)}
                                onSelect={() => open(t.id)}
                              >
                                {t.total > 0 && (
                                  <ProgressBar
                                    aria-label={`${say("Progress of", "Progresso de")} ${t.name}`}
                                    variant="bar"
                                    value={t.value}
                                    max={t.total}
                                    valueText={`${t.value}/${t.total} eps`}
                                  />
                                )}
                              </FeaturedCard>
                            );
                          })
                      : games.slice(0, 3).map((g) => (
                          <FeaturedCard
                            key={g.id}
                            data-item={g.id}
                            titleLevel={5}
                            title={g.name}
                            src={dimCover(g.id)}
                            color={g.color}
                            kind={g.platform}
                            icon={<Gamepad2 size="1em" />}
                            caption={g.last}
                            onSelect={() => open(g.id)}
                          >
                            <Text size="sm">{g.genres.join(" · ")}</Text>
                          </FeaturedCard>
                        ))}
                  </Grid>
                  <SectionHead
                    level={4}
                    icon={<LayoutGrid size="1em" />}
                    title={
                      domain === "media"
                        ? say("All titles", "Todos os títulos")
                        : say("All games", "Todos os jogos")
                    }
                    count={all.length}
                  />
                </>
              )}
              <div className="demo__posters">
                {domain === "media"
                  ? titles
                      .filter((t) => inTab(t.id, tab))
                      .map((t) => {
                        const Icon = ICONS[t.kind];
                        return (
                          <PosterCard
                            key={t.id}
                            data-item={t.id}
                            titleLevel={5}
                            title={t.name}
                            subtitle={`${t.kind} · ${t.year}`}
                            src={cover(t.id)}
                            tone={t.tone}
                            corner={<Icon size="1em" />}
                            onSelect={() => open(t.id)}
                          />
                        );
                      })
                  : games
                      .filter((g) => inTab(g.id, tab))
                      .map((g) => (
                        <PosterCard
                          key={g.id}
                          data-item={g.id}
                          titleLevel={5}
                          title={g.name}
                          subtitle={
                            g.hours ? `${g.platform} · ${g.hours}` : g.platform
                          }
                          src={cover(g.id)}
                          color={g.color}
                          corner={<Gamepad2 size="1em" />}
                          onSelect={() => open(g.id)}
                        />
                      ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Window>
  );
}

function TitlePage({
  title,
  onBack,
  onChange,
  onRate,
}: {
  title: Title;
  onBack: () => void;
  onChange: (id: string, to: (title: Title) => Title, spent: number) => void;
  onRate: (rating: number) => void;
}) {
  const report = useRef<HTMLParagraphElement>(null);
  const wasAtEdge = useRef(true);
  const isAtStart = title.value === 0 && title.minute === 0;
  const film = title.kind === FILM;
  const done = title.total > 0 && title.value >= title.total;
  useEffect(() => {
    if ((done || isAtStart) && !wasAtEdge.current)
      report.current?.focus({ preventScroll: true });
    wasAtEdge.current = done || isAtStart;
  }, [done, isAtStart]);
  const status = (value: number, minute: number) =>
    title.total && value >= title.total
      ? "completed"
      : value > 0 || minute > 0
        ? "watching"
        : "backlog";
  const set = (value: number, minute: number, spent: number) =>
    onChange(
      title.id,
      (now) => ({ ...now, value, minute, status: status(value, minute) }),
      spent,
    );
  const move = (by: number) => {
    if (film) {
      const value = Math.min(title.total, Math.max(0, title.value + by));
      return set(value, 0, value - title.value);
    }
    const at = title.value * title.length + title.minute;
    const next = Math.min(
      title.total ? title.total * title.length : Infinity,
      Math.max(0, at + by),
    );
    set(Math.floor(next / title.length), next % title.length, next - at);
  };
  const finish = () =>
    film
      ? set(title.total, 0, title.total - title.value)
      : set(title.value + 1, 0, title.length - title.minute);

  return (
    <>
      <BackButton onBack={onBack} />
      <div className="demo__item">
        <Cover
          title={title.name}
          src={cover(title.id)}
          tone={title.tone}
          glow
          loading="eager"
        />
        <div className="demo__facts">
          <Heading level={3} size="lg">
            {title.name}
          </Heading>
          <div className="demo__tags">
            <Tag tone={title.tone}>{title.kind}</Tag>
            {title.genres.map((genre) => (
              <Tag key={genre} tone="neutral">
                {genre}
              </Tag>
            ))}
          </div>
          <Text>{title.about}</Text>
          <div className="demo__panel">
            <ProgressBar
              label={
                film ? say("Minutes", "Minutos") : say("Episodes", "Episódios")
              }
              value={title.value}
              max={title.total || undefined}
              ongoing={!title.total}
              valueText={
                title.total
                  ? `${title.value}/${title.total} ${unit(title)}`
                  : soFar(title)
              }
            />
            <Text ref={report} tabIndex={-1} size="sm" aria-live="polite">
              {done
                ? say("All done. Nice!", "Tudo concluído. Boa!")
                : film
                  ? `${title.value} ${say("of", "de")} ${title.total} min`
                  : say(
                      `Now on episode ${title.value + 1}, ${title.minute} of ${title.length} min`,
                      `Agora no episódio ${title.value + 1}, ${title.minute} de ${title.length} min`,
                    )}
            </Text>
            <div className="demo__actions">
              <Button
                variant="primary"
                icon={<CheckIcon />}
                disabled={done}
                onClick={finish}
              >
                {film
                  ? say("Watched it", "Já assisti")
                  : done
                    ? say("Completed", "Concluído")
                    : `${say("Finish episode", "Concluir episódio")} ${title.value + 1}`}
              </Button>
              <Button
                variant="secondary"
                onClick={() => move(-10)}
                disabled={isAtStart}
              >
                -10m
              </Button>
              <Button
                variant="secondary"
                onClick={() => move(10)}
                disabled={done}
              >
                +10m
              </Button>
            </div>
          </div>
          <Score value={title.rating} onValueChange={onRate} />
        </div>
      </div>
    </>
  );
}

function GamePage({
  game,
  onBack,
  onLaunch,
  onRate,
}: {
  game: Game;
  onBack: () => void;
  onLaunch: () => void;
  onRate: (rating: number) => void;
}) {
  return (
    <>
      <BackButton onBack={onBack} />
      <div className="demo__item">
        <Cover
          title={game.name}
          src={cover(game.id)}
          color={game.color}
          glow
          loading="eager"
        />
        <div className="demo__facts">
          <Heading level={3} size="lg">
            {game.name}
          </Heading>
          <div className="demo__tags">
            <Tag tone="accent">{game.platform}</Tag>
            {game.genres.map((genre) => (
              <Tag key={genre} tone="neutral">
                {genre}
              </Tag>
            ))}
          </div>
          <Text>{game.about}</Text>
          <div className="demo__panel">
            <Text>
              {game.hours && `${game.hours} ${say("played", "de jogo")}. `}
              {say("Last played:", "Última vez:")} {game.last}.
            </Text>
            <div className="demo__actions">
              <Button
                variant="primary"
                icon={<PlayIcon />}
                disabled={!game.installed}
                onClick={onLaunch}
              >
                {say("Launch", "Jogar")}
              </Button>
              {!game.installed && (
                <Text size="sm">
                  {say(
                    "Not installed on this computer.",
                    "Não está instalado neste computador.",
                  )}
                </Text>
              )}
            </div>
          </div>
          <Score value={game.rating} onValueChange={onRate} />
        </div>
      </div>
    </>
  );
}

const BackButton = ({ onBack }: { onBack: () => void }) => (
  <Button
    data-back=""
    size="sm"
    variant="secondary"
    className="demo__back"
    icon={<ChevronLeftIcon />}
    onClick={onBack}
  >
    {say("Back to the library", "Voltar para a biblioteca")}
  </Button>
);
