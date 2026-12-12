import * as React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** @default "md" */
  size?: 'sm' | 'md' | 'lg';
  /** Show a visible border + surface fill. @default false */
  bordered?: boolean;
  /** Selected/toggled-on state (green). @default false */
  active?: boolean;
  /** Icon node. */
  children?: React.ReactNode;
}

/** Square icon-only button for toolbars and media-card actions. */
export function IconButton(props: IconButtonProps): JSX.Element;
