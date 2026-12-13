import type { Message } from "@/shared/i18n";

export interface BaseResponse<T> {
  message: string;
  payload: T;
}

export interface BaseError<T extends Message> {
  error: T;
}

export type ControllerResult<T, E extends Message> =
  BaseResponse<T> | BaseError<E>;
