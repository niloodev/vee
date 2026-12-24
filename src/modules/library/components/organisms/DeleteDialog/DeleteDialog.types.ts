export interface DeleteDialogProps {
  title: string;
  /** While its promise is pending, the dialog waits open. */
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}
