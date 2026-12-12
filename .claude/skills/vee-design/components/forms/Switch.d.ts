import * as React from 'react';

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Controlled checked state. */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
  /** Inline label to the right of the track. */
  label?: React.ReactNode;
}

/** On/off toggle: green when on, with a subtle phosphor glow on the knob. */
export function Switch(props: SwitchProps): JSX.Element;
