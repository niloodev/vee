import * as React from 'react';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Green accent variant (e.g. media type). @default false */
  accent?: boolean;
  /** When provided, renders a removable × affordance. */
  onRemove?: () => void;
  children?: React.ReactNode;
}

/** Quiet metadata tag: genres, media type, freeform labels. */
export function Tag(props: TagProps): JSX.Element;
