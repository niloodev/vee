import {
  ClockIcon,
  FeaturedCard,
  PlayIcon,
  ProgressBar,
  StatTile,
  Text,
} from "@niloodev/frog-ui";
import { Clapperboard, Gamepad2, Tv } from "lucide-react";
import type { ReactNode } from "react";

import { dimCover } from "./covers";
import { say } from "./language";
import { decimal } from "./site";
import { H, type Mood, W } from "./world";

/** What the camera looks at. `fx` and `fy` say where in the screen the point goes; `tall` is for a phone, with the diary over the lower part. */
interface Shot {
  x: number;
  y: number;
  w: number;
  fx: number;
  fy: number;
  tall: { x: number; y: number; w: number };
}
export interface Scene {
  time: string;
  title: string;
  text: string;
  piece: ReactNode;
  mood: Mood;
}
export interface Step extends Scene {
  tab: string;
  /** Leave it out to follow the color of the page. */
  accent?: string;
  /** Share of the scroll. */
  length: number;
  shot: Shot;
  /** Same place, a little later. */
  then?: Scene;
}
export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

const DARK = { pc: 0, tv: 0, phone: 0 };
const Expanse = ({ seen }: { seen: number }) => (
  <FeaturedCard
    title="The Expanse"
    kind={say("Series", "Série")}
    icon={<Tv size="1em" />}
    caption={say(`Next: ${seen + 1} of 24`, `Próximo: ${seen + 1} de 24`)}
    src={dimCover("expanse")}
  >
    <ProgressBar
      variant="bar"
      aria-label={say("Progress", "Progresso")}
      value={seen}
      max={24}
      valueText={`${seen}/24 eps`}
    />
  </FeaturedCard>
);
const Hours = ({ value }: { value: number }) => (
  <div className="night__tiles">
    <StatTile
      label={say("Watching", "Assistindo")}
      value={3}
      icon={<PlayIcon />}
    />
    <StatTile
      label={say("Hours this month", "Horas no mês")}
      value={decimal(value)}
      unit="h"
      icon={<ClockIcon />}
      tone="info"
    />
  </div>
);

export const STEPS: Step[] = [
  {
    time: "18:50",
    tab: say("Home", "Chegou"),
    length: 1,
    title: say("This is a night with vee.", "Assim é uma noite com o vee."),
    text: say(
      "Scroll down. You play and watch as always, and it remembers where you stopped.",
      "Role a página. Você joga e assiste como sempre, e ele guarda onde você parou.",
    ),
    piece: <Hours value={17.9} />,
    mood: {
      lights: { ...DARK, tv: 0.25, pc: 0.35 },
      pc: "game",
      tv: "series",
      hour: 0,
      frog: "mid",
      asleep: false,
    },
    shot: {
      x: 128,
      y: 54,
      w: 188,
      fx: 0.62,
      fy: 0.5,
      tall: { x: 90, y: 68, w: 52 },
    },
  },
  {
    time: "19:37",
    tab: say("Played", "Jogou"),
    accent: "azure",
    length: 1,
    title: say("You close Celeste.", "Você fecha o Celeste."),
    text: say(
      "Connect Steam once, and vee adds up the time of each game. You do not even need to sign in.",
      "Ligue a Steam uma vez, e o vee soma o tempo de cada jogo. Nem precisa entrar na sua conta.",
    ),
    piece: (
      <FeaturedCard
        title="Celeste"
        kind="PC"
        icon={<Gamepad2 size="1em" />}
        caption={say("Last played: today", "Última vez: hoje")}
        src={dimCover("celeste")}
      >
        <Text size="sm">{say("12 h played", "12 h de jogo")}</Text>
      </FeaturedCard>
    ),
    mood: {
      lights: { ...DARK, pc: 1 },
      pc: "game",
      tv: "off",
      hour: 0.14,
      frog: "pc",
      asleep: false,
    },
    shot: {
      x: 63,
      y: 68,
      w: 108,
      fx: 0.7,
      fy: 0.5,
      tall: { x: 64, y: 70, w: 46 },
    },
  },
  {
    time: "20:15",
    tab: say("Watched", "Assistiu"),
    length: 1.6,
    title: say("You press play on Stremio.", "Você dá play no Stremio."),
    text: say(
      "With your account connected, vee knows the episode and the minute you are on.",
      "Com a conta conectada, o vee sabe qual é o episódio e em que minuto você está.",
    ),
    piece: <Expanse seen={7} />,
    mood: {
      lights: { ...DARK, tv: 1 },
      pc: "off",
      tv: "series",
      hour: 0.35,
      frog: "tv",
      asleep: false,
    },
    shot: {
      x: 127,
      y: 69,
      w: 112,
      fx: 0.7,
      fy: 0.5,
      tall: { x: 126, y: 69, w: 52 },
    },
    then: {
      time: "20:38",
      title: say("The episode ends.", "O episódio acaba."),
      text: say(
        "The next one is already marked, and the hours of the month go up. You wrote nothing down.",
        "O próximo já fica marcado, e as horas do mês sobem. Você não anotou nada.",
      ),
      piece: <Expanse seen={8} />,
      mood: {
        lights: { ...DARK, tv: 0.8 },
        pc: "off",
        tv: "credits",
        hour: 0.46,
        frog: "tv",
        asleep: false,
      },
    },
  },
  {
    time: "22:10",
    tab: say("Noted", "Anotou"),
    accent: "amber",
    length: 1,
    title: say("A friend recommends a film.", "Um amigo indica um filme."),
    text: say(
      "You add it to the backlog and pick the cover. What does not come from Steam or Stremio goes in like this, by hand.",
      "Você põe na fila e escolhe a capa. O que não vem da Steam nem do Stremio entra assim, à mão.",
    ),
    piece: (
      <FeaturedCard
        title={say("Dune", "Duna")}
        kind={say("Film", "Filme")}
        icon={<Clapperboard size="1em" />}
        caption={say("Backlog", "Na fila")}
        src={dimCover("dune")}
      >
        <Text size="sm">{say("Science fiction", "Ficção científica")}</Text>
      </FeaturedCard>
    ),
    mood: {
      lights: { ...DARK, phone: 1 },
      pc: "off",
      tv: "off",
      hour: 0.78,
      frog: "mid",
      asleep: false,
    },
    shot: {
      x: 95,
      y: 82,
      w: 78,
      fx: 0.7,
      fy: 0.62,
      tall: { x: 96, y: 80, w: 34 },
    },
  },
  {
    time: "23:40",
    tab: say("Slept", "Dormiu"),
    accent: "cyan",
    length: 1,
    title: say(
      "You sleep with nothing to memorize.",
      "Você dorme sem decorar nada.",
    ),
    text: say(
      "When you open it again, vee checks what changed and shows the next episode.",
      "Quando abrir de novo, o vee confere o que mudou e mostra o próximo episódio.",
    ),
    piece: <Hours value={18.7} />,
    mood: {
      lights: DARK,
      pc: "off",
      tv: "off",
      hour: 1,
      frog: "mid",
      asleep: true,
    },
    shot: {
      x: 100,
      y: 62,
      w: 150,
      fx: 0.62,
      fy: 0.56,
      tall: { x: 98, y: 76, w: 44 },
    },
  },
  {
    time: "18:55",
    tab: say("Back", "Voltou"),
    length: 1.1,
    title: say(
      "The next day, it is all there.",
      "No dia seguinte, está tudo lá.",
    ),
    text: say(
      "Keep scrolling and try it yourself.",
      "Continue rolando e mexa nele você mesmo.",
    ),
    piece: <Expanse seen={8} />,
    mood: {
      lights: { ...DARK, pc: 1 },
      pc: "vee",
      tv: "off",
      hour: 0.02,
      frog: "pc",
      asleep: false,
    },
    shot: {
      x: 61.5,
      y: 51,
      w: 58,
      fx: 0.68,
      fy: 0.5,
      tall: { x: 61.5, y: 56, w: 38 },
    },
  },
];
export const LAST = STEPS.length - 1;
const TOTAL = STEPS.reduce((sum, { length }) => sum + length, 0);
const THEN = 0.32;
const HOLD = 0.5;

export const smooth = (at: number) => {
  const t = Math.min(1, Math.max(0, at));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Turns the scroll of the section, from 0 to 1, into a place in the story. Past the last step, the camera goes into the monitor. */
export function storyAt(progress: number) {
  let left = Math.min(1, Math.max(0, progress)) * TOTAL;
  let step = 0;
  while (step < LAST && left >= STEPS[step].length)
    left -= STEPS[step++].length;
  const local = left / STEPS[step].length;
  const hold = step === LAST ? 0.22 : STEPS[step].then ? 0.68 : HOLD;
  return {
    step,
    isLater: Boolean(STEPS[step].then) && local > THEN,
    /** The part of the step that is travel, from 0 to 1. */
    travel: Math.max(0, (local - hold) / (1 - hold)),
  };
}
export const progressOf = (step: number) =>
  (STEPS.slice(0, step).reduce((sum, { length }) => sum + length, 0) + 0.08) /
  TOTAL;

/** Part of the room in sight. On a phone it may go below the floor, where the diary covers it. */
export function viewOf(step: number, ratio: number, isTall: boolean): View {
  const { shot } = STEPS[step];
  const w = Math.min(
    isTall ? shot.tall.w : shot.w,
    W,
    H * ratio * (isTall ? 1.3 : 1),
  );
  const h = w / ratio;
  const [x, y, fx, fy] = isTall
    ? [shot.tall.x, shot.tall.y, 0.5, 0.36]
    : [shot.x, shot.y, shot.fx, shot.fy];
  const clamp = (value: number, most: number) =>
    Math.min(Math.max(0, most), Math.max(0, value));
  return {
    x: clamp(x - fx * w, W - w),
    y: clamp(y - fy * h, H - h * (isTall ? 0.6 : 1)),
    w,
    h,
  };
}
/** Zooms toward one point, instead of drifting sideways on the way. */
export function between(from: View, to: View, t: number): View {
  const w = Math.exp(mix(Math.log(from.w), Math.log(to.w), t));
  const change = to.w - from.w;
  const s = Math.abs(change) < 1 ? t : (w - from.w) / change;
  return {
    x: mix(from.x, to.x, s),
    y: mix(from.y, to.y, s),
    w,
    h: (w * from.h) / from.w,
  };
}
