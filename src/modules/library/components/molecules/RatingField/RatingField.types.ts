export interface RatingFieldProps {
  label: string;
  value: number;
  onValueChange: (rating: number) => void;
  /** Words for a rating of zero, announced when it is cleared. */
  emptyLabel: string;
  /** Words shown over the chosen score, which a press clears. */
  clearLabel?: string;
  /** Shows the label above the stars, when nothing around names them. */
  showLabel?: boolean;
}
