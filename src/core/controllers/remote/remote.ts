import { RemoteError } from "@/core/models/remote";
import type { RemoteFailure } from "@/core/models/remote";
import type { Message } from "@/shared/i18n";

/** Answers for one service. What does not make sense counts as the service not answering: the next sync tries again. */
export const createAnswer =
  (errors: Record<RemoteFailure, Message>) =>
  async <T>(name: string, ask: () => Promise<T>) => {
    try {
      return { message: `${name} done`, payload: await ask() };
    } catch (error) {
      if (error instanceof RemoteError) return { error: errors[error.reason] };
      console.error(`${name} failed:`, error);
      return { error: errors.offline };
    }
  };

export const nothing = async (work: Promise<void>) => {
  await work;
  return null;
};
