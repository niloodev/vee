export interface RatingFieldProps {
  label: string;
  value: number;
  onValueChange: (rating: number) => void;
  /** Name of the button that takes the rating back to zero. */
  clearLabel: string;
  /** Shows the label above the stars, when nothing around names them. */
  showLabel?: boolean;
}
