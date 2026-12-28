import {
  Button,
  Heading,
  IconButton,
  PlayIcon,
  Reveal,
  Text,
  toast,
  VisuallyHidden,
  Window,
} from "@niloodev/frog-ui";
import { Pause } from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";

import { useAppearance } from "./appearance";
import { say } from "./language";
import {
  between,
  LAST,
  progressOf,
  smooth,
  STEPS,
  storyAt,
  type View,
  viewOf,
} from "./scenes";
import { goTo, PLACES } from "./site";
import { drawTinyVee, H, PC_SCREEN, THINGS_AT, W, World } from "./world";

const THINGS = {
  pc: say("Computer", "Computador"),
  tv: say("Television", "Televisão"),
  shelf: say("Bookshelf", "Estante"),
  arcade: say("Arcade", "Fliperama"),
};
const FLIGHT = 0.7;
/** The camera arrives at the monitor, then the real window takes its place. */
const ARRIVED = 0.6;

export function Night() {
  const { still, change } = useAppearance();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const view = useRef<View>({ x: 0, y: 0, w: W, h: H });
  const flight = useRef<{ from: View; start: number } | null>(null);
  const [step, setStep] = useState(0);
  const [isLater, setIsLater] = useState(false);
  const [spoken, setSpoken] = useState("");
  const now = STEPS[step];
  const scene = (isLater && now.then) || now;

  useEffect(() => {
    let room: { world: World; tiny: HTMLCanvasElement } | undefined;
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const app = document.getElementById("app")!;
    const demo = document.getElementById("app-window")!;
    let request = 0;
    let story = -1;
    let paintedAt = 0;
    let drawnAt = -1;
    let drawnKey = "";
    let isSeen = false;

    const progress = () => {
      const box = track.current!.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage.current!).top) || 0;
      return (top - box.top) / (box.height - stage.current!.offsetHeight);
    };
    /** Where the camera has to be for the monitor to sit exactly behind the real window. */
    const behindDemo = (width: number, height: number): View => {
      const frame = stage.current!.getBoundingClientRect();
      const box = demo.getBoundingClientRect();
      const w = (PC_SCREEN.w * frame.width) / box.width;
      return {
        x: PC_SCREEN.x - ((box.left - frame.left) / frame.width) * w,
        y: PC_SCREEN.y - ((box.top - frame.top) / frame.width) * w,
        w,
        h: (w * height) / width,
      };
    };
    const show = (depth: number) => {
      const arrival = still ? 1 : smooth((depth - ARRIVED) / 0.25);
      stage.current!.style.setProperty(
        "--over",
        String(1 - smooth(depth / 0.15)),
      );
      stage.current!.style.setProperty(
        "--depth",
        String(smooth(depth * 1.5 - 0.5)),
      );
      stage.current!.toggleAttribute("data-diving", depth > 0.15);
      app.style.opacity = String(Math.max(0.001, arrival));
      app.style.pointerEvents = arrival > 0.5 ? "" : "none";
    };

    const paint = (stamp: number) => {
      request = requestAnimationFrame(paint);
      if (!isSeen) return;
      room ??= { world: new World(), tiny: drawTinyVee().canvas() };
      const { world, tiny } = room;
      const seconds = stamp / 1000;
      const passed = Math.min(0.1, seconds - paintedAt);
      paintedAt = seconds;

      const goal = storyAt(progress());
      const place =
        goal.step +
        (still ? 0 : smooth(goal.travel) * (goal.step === LAST ? 0 : 1));
      const depth = still || goal.step < LAST ? 0 : goal.travel;
      const isFlying = flight.current !== null;
      const before = story;
      story =
        story < 0 || still || isFlying
          ? place
          : story + (place - story) * (1 - Math.exp(-passed * 10.5));
      if (Math.abs(place - story) < 0.001) story = place;

      const current = Math.min(LAST, Math.round(story));
      const later =
        goal.step > current || (goal.step === current && goal.isLater);
      const { mood } = (later && STEPS[current].then) || STEPS[current];
      const { frog } = STEPS[Math.min(LAST, Math.floor(story + 0.82))].mood;

      const scale = Math.min(1.5, devicePixelRatio);
      const width = Math.round(element.clientWidth * scale);
      const height = Math.round(element.clientHeight * scale);
      const key = [current, later, width, height].join();
      const isStale = key !== drawnKey;
      const isTime = !still && seconds - drawnAt > 1 / 15;
      if (!isStale && !isTime && !isFlying && story === before && !depth)
        return;
      if (isStale || isTime) {
        world.draw({ ...mood, frog }, seconds, still);
        drawnAt = seconds;
        drawnKey = key;
      }
      setStep(current);
      setIsLater(later);
      show(depth);
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
      }

      const ratio = width / height;
      const isTall = element.clientWidth < 960 && ratio < 1.4;
      const from = Math.floor(story);
      let seen = between(
        viewOf(from, ratio, isTall),
        viewOf(Math.min(LAST, from + 1), ratio, isTall),
        story % 1,
      );
      if (depth > 0)
        seen = between(
          seen,
          behindDemo(width, height),
          smooth(depth / ARRIVED),
        );
      if (flight.current) {
        const t = (seconds - flight.current.start) / FLIGHT;
        seen = between(flight.current.from, seen, smooth(t));
        if (t >= 1) flight.current = null;
      }
      view.current = seen;

      const zoom = width / seen.w;
      const floor = (H - seen.y) * zoom;
      context.imageSmoothingEnabled = false;
      context.fillStyle = "#07080a";
      context.fillRect(0, 0, width, height);
      context.drawImage(
        world.canvas,
        -seen.x * zoom,
        -seen.y * zoom,
        W * zoom,
        H * zoom,
      );
      if (floor < height)
        context.drawImage(
          world.canvas,
          0,
          H - 1,
          W,
          1,
          -seen.x * zoom,
          floor - 1,
          W * zoom,
          height - floor + 1,
        );
      if (depth > 0.15) {
        context.globalAlpha = smooth((depth - 0.15) * 5);
        context.drawImage(
          tiny,
          (PC_SCREEN.x - seen.x) * zoom,
          (PC_SCREEN.y - seen.y) * zoom,
          PC_SCREEN.w * zoom,
          PC_SCREEN.h * zoom,
        );
        context.globalAlpha = 1;
      }
    };

    const watcher = new IntersectionObserver(
      ([entry]) => (isSeen = entry.isIntersecting),
      { rootMargin: "20%" },
    );
    watcher.observe(track.current!);
    request = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(request);
      watcher.disconnect();
      app.style.opacity = "";
      app.style.pointerEvents = "";
    };
  }, [still]);

  useEffect(() => {
    const strip = tabs.current!;
    const tab = strip.children[step] as HTMLElement;
    strip.scrollLeft =
      tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }, [step]);

  const jump = (to: number) => {
    const box = track.current!.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(stage.current!).top) || 0;
    const room = box.height - stage.current!.offsetHeight;
    if (!still)
      flight.current = { from: view.current, start: performance.now() / 1000 };
    scrollTo({
      top: scrollY + box.top - top + room * progressOf(to),
      behavior: "instant",
    });
    const { time, title, text } = STEPS[to];
    setSpoken(`${time}. ${title} ${text}`);
  };
  const thingAt = (event: MouseEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    const x =
      view.current.x +
      ((event.clientX - box.left) / box.width) * view.current.w;
    const y =
      view.current.y +
      ((event.clientY - box.top) / box.height) * view.current.h;
    return (Object.keys(THINGS_AT) as (keyof typeof THINGS_AT)[]).find(
      (name) => {
        const it = THINGS_AT[name];
        return x >= it.x && x < it.x + it.w && y >= it.y && y < it.y + it.h;
      },
    );
  };
  const touch = (event: MouseEvent) => {
    const thing = thingAt(event);
    if (thing === "pc") jump(1);
    if (thing === "tv") jump(2);
    if (thing === "shelf") goTo(PLACES.app);
    if (thing === "arcade")
      toast({
        title: say("It ate your coin.", "Ficha engolida."),
        description: say(
          "vee cannot launch this one yet. Your games, yes.",
          "Este o vee ainda não abre. Os seus jogos, sim.",
        ),
      });
  };

  return (
    <section
      id={PLACES.night}
      className="night"
      ref={track}
      aria-labelledby="night-title"
    >
      <VisuallyHidden>
        <h2 id="night-title">
          {say("A night with vee", "Uma noite com o vee")}
        </h2>
        <ol>
          {STEPS.flatMap((it) => (it.then ? [it, it.then] : [it])).map((it) => (
            <li key={it.time}>
              {it.time}. {it.title} {it.text}
            </li>
          ))}
        </ol>
        <p role="status">{spoken}</p>
      </VisuallyHidden>
      <div className="night__stage" ref={stage}>
        <canvas
          ref={canvas}
          aria-hidden="true"
          onClick={touch}
          onPointerMove={(event) => {
            const thing = thingAt(event);
            event.currentTarget.style.cursor = thing ? "pointer" : "";
            event.currentTarget.title = thing ? THINGS[thing] : "";
          }}
        />
        <div className="night__over" data-accent={now.accent}>
          <div className="night__tools">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => goTo(PLACES.app)}
            >
              {say("Skip to the app", "Pular para o app")}
            </Button>
            <IconButton
              size="sm"
              variant="outline"
              label={
                still
                  ? say("Turn motion on", "Ligar o movimento")
                  : say("Pause motion", "Pausar o movimento")
              }
              icon={still ? <PlayIcon /> : <Pause size="1em" />}
              onClick={() => change({ still: !still })}
            />
          </div>
          <Window
            title={say("a night, hour by hour", "uma noite, hora a hora")}
            className="night__panel"
            active
            inert
            aria-hidden="true"
            flush
          >
            <div className="night__say">
              <span className="night__clock">{scene.time}</span>
              <Reveal key={scene.time} effect="glitch" className="night__words">
                <Heading level={3} size="md">
                  {scene.title}
                </Heading>
                <Text>{scene.text}</Text>
              </Reveal>
            </div>
            <div className="night__piece">{scene.piece}</div>
          </Window>
          <nav
            className="night__tabs"
            ref={tabs}
            aria-label={say("Moments of the night", "Momentos da noite")}
          >
            {STEPS.map((it, index) => (
              <Button
                key={it.tab}
                size="sm"
                variant={index === step ? "outline" : "secondary"}
                aria-current={index === step ? "step" : undefined}
                onClick={() => jump(index)}
              >
                <span className="night__hour">{it.time}</span>
                <span className="night__tab">{it.tab}</span>
              </Button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
