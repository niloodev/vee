import { useEffect, useRef } from "react";

import { PLAY_MARK_LIDS, PLAY_MARK_PIXELS } from "./playmark";

const PUPIL = "var(--frog-black)";
const body = PLAY_MARK_PIXELS.filter(({ fill }) => fill !== PUPIL);
const pupils = PLAY_MARK_PIXELS.filter(({ fill }) => fill === PUPIL);
const dot = (x: number, y: number, fill: string) => (
  <rect
    key={`${x},${y},${fill}`}
    x={x}
    y={y}
    width="1.04"
    height="1.04"
    fill={fill}
  />
);

/** The mark of the Vee. With `gaze`, the eyes follow the pointer. */
export function Mark({
  size,
  gaze,
}: {
  size?: number | string;
  gaze?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!gaze) return;
    const follow = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (box)
        ref.current!.dataset.look =
          event.clientX < box.left + box.width / 2 ? "left" : "right";
    };
    addEventListener("pointermove", follow, { passive: true });
    return () => removeEventListener("pointermove", follow);
  }, [gaze]);
  return (
    <svg
      ref={ref}
      className="mark"
      width={size}
      height={size}
      viewBox="0 0 18 18"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {body.map(({ x, y, fill }) => dot(x, y, fill))}
      {pupils.map(({ x, y }) => dot(x, y, "#eafff3"))}
      <g className="mark__pupils">
        {pupils.map(({ x, y }) => dot(x, y, PUPIL))}
      </g>
      {gaze && (
        <g className="mark__lids">
          {PLAY_MARK_LIDS.map(([x, y]) => dot(x, y, "var(--frog-accent)"))}
        </g>
      )}
    </svg>
  );
}
