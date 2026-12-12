import * as React from 'react';

/**
 * Props for the terminal-styled text input.
 *
 * @startingPoint section="Forms" subtitle="Inputs, selects & switches" viewport="700x300"
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Uppercase field label above the input. */
  label?: string;
  /** Helper text below the input. */
  hint?: string;
  /** Error message: turns the field red and replaces the hint. */
  error?: string;
  /** @default "md" */
  size?: 'sm' | 'md';
  /** Leading glyph inside the field. @default "▸" */
  prefix?: React.ReactNode;
  /** Show the leading prefix glyph. @default true */
  showPrefix?: boolean;
  required?: boolean;
  disabled?: boolean;
}

/**
 * Terminal-styled text input with a phosphor prefix caret.
 */
export function Input(props: InputProps): JSX.Element;
