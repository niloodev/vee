import type { IIntegration } from "@/core/models/integrations";
import type {
  Connector,
  Reading,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { createBlankItem } from "@/modules/library/rules";
import { untranslated } from "@/shared/i18n";

export interface FakeTitle {
  id: string;
  name: string;
  /** Episodes watched in the service. */
  value: number;
  isSuggested?: boolean;
  details?: Partial<TitleDetails> | null;
}

const EPISODES = 10;
const EPISODE_MINUTES = 30;
const MINUTES_BETWEEN_STATES = 60;

/** A service kept in memory, to test the sync without any network. */
export const createFakeConnector = () => {
  const service = {
    titles: [] as FakeTitle[],
    problem: undefined as Reading["problem"],
    account: {
      accountId: "a1",
      accountName: "Ana",
      access: "" as IIntegration["access"],
    },
  };
  const findTitle = ({ externalId }: RemoteTitle) =>
    service.titles.find(({ id }) => id === externalId);

  const connector: Connector = {
    id: "stremio",
    name: "Stremio",
    icon: "play",
    about: untranslated("About"),
    connectLabel: untranslated("Connect"),
    waitingLabel: untranslated("Waiting for you"),
    connect: async () => ({ ok: true, account: service.account }),
    openAgain: async () => null,
    disconnect: async () => true,
    read: async () => ({
      problem: service.problem,
      titles: service.titles.map(({ id, name, value, isSuggested = true }) => ({
        externalId: id,
        domain: "media" as const,
        name,
        about: untranslated("Series"),
        seen: String(value),
        isSuggested,
      })),
    }),
    details: async (title) => {
      const found = findTitle(title);
      if (!found || found.details === null) return null;
      return {
        title: found.name,
        genres: [],
        summary: "",
        developer: "",
        publisher: "",
        cover: "",
        banner: "",
        icon: "",
        total: EPISODES,
        epDuration: EPISODE_MINUTES,
        value: found.value,
        epMinute: 0,
        isWatched: found.value === EPISODES,
        isComplete: true,
        ...found.details,
      };
    },
    titleKeys: ({ name }, details) =>
      [details?.title, name].flatMap((key) => (key ? [key.toLowerCase()] : [])),
    itemKeys: ({ title }) => [title.toLowerCase()],
    create: (title, details) =>
      Object.assign(createBlankItem("media"), {
        title: details?.title ?? title.name,
        synopsis: details?.summary ?? "",
        value: details?.value ?? 0,
        total: details?.total ?? 0,
        epDuration: details?.epDuration ?? 0,
      }),
    change: (item, { details, before }) =>
      item.domain === "media" && (before !== null || item.value === 0)
        ? { ...item, value: details.value, total: details.total }
        : item,
    minutesBetween: (before, after) =>
      (Number(after) - Number(before)) * MINUTES_BETWEEN_STATES,
  };
  return { service, connector };
};
