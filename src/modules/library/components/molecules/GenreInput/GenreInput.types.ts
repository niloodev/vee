export interface GenreInputProps {
  label: string;
  value: string[];
  onValueChange: (genres: string[]) => void;
  placeholder?: string;
  /** Genres offered with one press, in the language of the interface. */
  suggestions?: string[];
}
