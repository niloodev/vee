import type { ClipboardEvent, ReactNode } from "react";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** File name shown in the header, the same in every language. */
  title: string;
  /** Name read by assistive technology. */
  label: string;
  width?: number;
  /** Paste anywhere in the dialog. It never reaches what is behind it. */
  onPaste?: (event: ClipboardEvent) => void;
  children: ReactNode;
  footer?: ReactNode;
}
