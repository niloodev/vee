import type { ControllerResult } from "@/core/controllers/controllers.types";
import type {
  RecompDetails,
  RecompLibrary,
  RecompShape,
} from "@/core/models/recomp";
import type { Message } from "@/shared/i18n";

type Answer<T> = Promise<ControllerResult<T, Message>>;

export interface IRecompController {
  getLibrary: () => Answer<RecompLibrary | null>;
  getStamp: () => Answer<string>;
  getDetails: (id: string) => Answer<RecompDetails>;
  getImage: (id: string, shape: RecompShape) => Answer<Blob>;
  openGame: (id: string) => Answer<null>;
}
