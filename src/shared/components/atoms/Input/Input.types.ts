import type { InputHTMLAttributes, ReactNode, Ref } from "react";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "prefix"
> {
  ref?: Ref<HTMLInputElement>;
  label?: string;
  prefix?: ReactNode;
  hint?: string;
  error?: string;
  mono?: boolean;
}
