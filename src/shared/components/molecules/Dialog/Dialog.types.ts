import type { ReactNode } from "react";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** File name shown in the header, the same in every language. */
  title: string;
  /** Name read by assistive technology. */
  label: string;
  width?: number;
  children: ReactNode;
  footer?: ReactNode;
}
