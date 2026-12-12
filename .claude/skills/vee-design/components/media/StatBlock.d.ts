import * as React from 'react';

export interface StatBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Uppercase label. */
  label: React.ReactNode;
  /** Big number / value. */
  value: React.ReactNode;
  /** Unit suffix (e.g. "h", "eps"). */
  unit?: string;
  /** Secondary line under the value. */
  sub?: React.ReactNode;
  /** true for a green dot+value, or a CSS color string for a custom accent. */
  accent?: boolean | string;
}

/** Compact dashboard stat: pixel display number with a label. */
export function StatBlock(props: StatBlockProps): JSX.Element;
