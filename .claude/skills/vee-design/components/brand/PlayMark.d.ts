import * as React from 'react';

export interface PlayMarkProps extends React.SVGAttributes<SVGSVGElement> {
  /** Rendered size in px (square). @default 32 */
  size?: number;
  /** Idle animation: blink + gentle hop + glow pulse (respects prefers-reduced-motion). @default false */
  animated?: boolean;
  /** Add a static phosphor drop-shadow glow (ignored when animated). @default false */
  glow?: boolean;
}

/**
 * The Vee brand mark: a frog-shaped play button (rounded arcade body, play triangle
 * carved from the negative space, two frog eyes on top). Pixel-art, theme-driven.
 *
 * @startingPoint section="Brand" subtitle="Animated frog-play mark" viewport="700x260"
 */
export function PlayMark(props: PlayMarkProps): JSX.Element;
