import type { ControllerResult } from "@/core/controllers/controllers.types";
import type {
  StremioAccount,
  StremioDetails,
  StremioKind,
  StremioTitle,
} from "@/core/models/stremio";
import type { Message } from "@/shared/i18n";

type Answer<T> = Promise<ControllerResult<T, Message>>;

export interface IStremioController {
  startLink: () => Answer<null>;
  openLink: () => Answer<null>;
  checkLink: () => Answer<StremioAccount | null>;
  cancelLink: () => Answer<null>;
  getLibrary: () => Answer<StremioTitle[]>;
  getDetails: (kind: StremioKind, id: string) => Answer<StremioDetails>;
  getImage: (kind: StremioKind, id: string, isBanner: boolean) => Answer<Blob>;
  openTitle: (kind: StremioKind, id: string) => Answer<null>;
  forgetAccess: () => Answer<boolean>;
}
