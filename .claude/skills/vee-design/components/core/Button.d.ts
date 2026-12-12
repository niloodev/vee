import * as React from 'react';

/**
 * Props for the Vee primary action button.
 *
 * @startingPoint section="Core" subtitle="Button variants & sizes" viewport="700x340"
 */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. @default "primary" */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Size. @default "md" */
  size?: 'sm' | 'md' | 'lg';
  /** Leading icon node (SVG / glyph). */
  icon?: React.ReactNode;
  /** Trailing icon node. */
  iconRight?: React.ReactNode;
  /** Stretch to fill container width. @default false */
  block?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

/**
 * Primary action button for Vee: terminal-styled with phosphor-green primary.
 */
export function Button(props: ButtonProps): JSX.Element;
