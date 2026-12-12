import * as React from 'react';

export interface SelectOption { value: string; label: string; }

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Uppercase field label. */
  label?: string;
  /** Options as strings or {value,label}; or pass <option> children directly. */
  options?: Array<string | SelectOption>;
  children?: React.ReactNode;
}

/** Native <select> styled to match Vee's terminal fields. */
export function Select(props: SelectProps): JSX.Element;
