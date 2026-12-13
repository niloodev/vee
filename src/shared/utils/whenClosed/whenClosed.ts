/** Turns a close function into the `onOpenChange` of a frog-ui layer, called only when it closes. */
export const whenClosed = (close: () => void) => (open: boolean) => {
  if (!open) close();
};
