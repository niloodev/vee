import * as React from 'react';

export interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the dialog is shown. Renders nothing when false. */
  open: boolean;
  /** Called on overlay click, close button, or Escape. */
  onClose?: () => void;
  /** Title shown in the terminal-style title bar (after "vee: "). @default "window.sh" */
  title?: string;
  /** Footer node: typically the action buttons, right-aligned. */
  footer?: React.ReactNode;
  /** Panel width in px. @default 540 */
  width?: number;
  children?: React.ReactNode;
}

/**
 * Terminal-window modal dialog with traffic-light chrome and an Esc/overlay close.
 *
 * @startingPoint section="Feedback" subtitle="Modal dialog" viewport="700x420"
 */
export function Dialog(props: DialogProps): JSX.Element;
