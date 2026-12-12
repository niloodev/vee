import * as React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Uppercase field label. */
  label?: string;
  /** Helper text below the field (left side). */
  hint?: string;
  /** @default 4 */
  rows?: number;
  /** Max characters; also shows a live counter. */
  maxLength?: number;
}

/** Multi-line text field, styled to match Input. Used for synopsis / notes. */
export function Textarea(props: TextareaProps): JSX.Element;
