import { z } from "zod";

import { getItems } from "@/core/controllers/items";
import type { IItem } from "@/core/models/items";
import type { McpAnswer, McpToolDefinition } from "@/core/models/mcp";
import { typeOf } from "@/modules/library/library.utils";
import {
  changeStatus,
  createBlankItem,
  stepEpisodes,
  stepMinutes,
} from "@/modules/library/rules";
import {
  addItem,
  changeItem,
  inOrder,
  trackProgress,
} from "@/modules/library/services";

import {
  addGameSchema,
  addMediaSchema,
  getSchema,
  progressSchema,
  searchSchema,
  updateGameSchema,
  updateMediaSchema,
} from "./tools.schemas";
import type { LibraryTool, ToolActions } from "./tools.types";

type Found = { ok: true; item: IItem } | { ok: false; error: string };

const defineTool = <T extends z.ZodType>(
  tool: Omit<LibraryTool, "schema" | "run"> & {
    schema: T;
    run: (input: z.infer<T>, actions: ToolActions) => Promise<McpAnswer>;
  },
): LibraryTool => ({
  ...tool,
  run: async (input, actions) => {
    const parsed = tool.schema.safeParse(input);
    return parsed.success
      ? tool.run(parsed.data, actions)
      : { error: `Invalid input. ${z.prettifyError(parsed.error)}` };
  },
});

const readLibrary = () => inOrder(getItems);

const findItem = async (uid: string): Promise<Found> => {
  const items = await readLibrary();
  if ("error" in items) return { ok: false, error: items.error };
  const item = items.payload.find((current) => current.uid === uid);
  return item
    ? { ok: true, item }
    : { ok: false, error: "There is no item with this uid" };
};

const present = (item: IItem) => {
  const common = {
    uid: item.uid,
    domain: item.domain,
    title: item.title,
    type: typeOf(item),
    status: item.status,
    year: item.year,
    rating: item.rating,
    genres: item.genres,
    notes: item.notes,
  };
  return item.domain === "media"
    ? {
        ...common,
        synopsis: item.synopsis,
        value: item.value,
        total: item.total,
        unit: item.unit,
        epMinute: item.epMinute,
        epDuration: item.epDuration,
      }
    : {
        ...common,
        description: item.description,
        platform: item.platform,
        developer: item.developer,
        publisher: item.publisher,
        lastPlayed: item.lastPlayed,
      };
};

const summarize = (item: IItem) => {
  const { uid, domain, title, type, status, year, rating } = present(item);
  return { uid, domain, title, type, status, year, rating };
};

const matches = (
  item: IItem,
  { domain, query, status, type }: z.infer<typeof searchSchema>,
) => {
  const term = query?.trim().toLowerCase();
  return (
    (!domain || item.domain === domain) &&
    (!status || item.status === status) &&
    (!type || typeOf(item) === type) &&
    (!term ||
      [item.title, ...item.genres].some((text) =>
        text.toLowerCase().includes(term),
      ))
  );
};

/** Fields the person did not send stay as they are. A status goes through the same rules as in the app. */
const merge = (item: IItem, changes: Record<string, unknown>): IItem => {
  const sent = Object.fromEntries(
    Object.entries(changes).filter(
      ([key, value]) => key !== "status" && value !== undefined,
    ),
  );
  const merged = { ...item, ...sent } as IItem;
  return typeof changes.status === "string"
    ? changeStatus(merged, changes.status)
    : merged;
};

const add = async (
  domain: IItem["domain"],
  fields: Record<string, unknown>,
  { upsertItem }: ToolActions,
): Promise<McpAnswer> => {
  const result = await addItem({
    item: merge(createBlankItem(domain), fields),
    upsertItem,
  });
  return result.ok ? { result: present(result.item) } : { error: result.error };
};

const update = async (
  domain: IItem["domain"],
  { uid, ...changes }: { uid: string } & Record<string, unknown>,
  { upsertItem }: ToolActions,
): Promise<McpAnswer> => {
  const found = await findItem(uid);
  if (!found.ok) return { error: found.error };
  if (found.item.domain !== domain)
    return { error: `This item belongs to ${found.item.domain}` };

  const result = await changeItem({
    item: merge(found.item, changes),
    upsertItem,
  });
  return result.ok ? { result: present(result.item) } : { error: result.error };
};

export const LIBRARY_TOOLS: LibraryTool[] = [
  defineTool({
    name: "search_library",
    title: "Search the library",
    description:
      "Lists titles and games, newest first, with their uid. Filter by domain, status, type or text.",
    readOnly: true,
    schema: searchSchema,
    run: async (input) => {
      const items = await readLibrary();
      if ("error" in items) return { error: items.error };
      const found = items.payload.filter((item) => matches(item, input));
      return {
        result: {
          total: found.length,
          items: found
            .slice(input.offset, input.offset + input.limit)
            .map(summarize),
        },
      };
    },
  }),
  defineTool({
    name: "get_item",
    title: "Get an item",
    description:
      "Returns everything about one title or game, including notes and progress.",
    readOnly: true,
    schema: getSchema,
    run: async ({ uid }) => {
      const found = await findItem(uid);
      return found.ok
        ? { result: present(found.item) }
        : { error: found.error };
    },
  }),
  defineTool({
    name: "add_title",
    title: "Add a title",
    description:
      "Adds a series, film, podcast or video series. For a film, value and total are minutes; for the others, finished and total episodes, where total 0 means ongoing.",
    readOnly: false,
    schema: addMediaSchema,
    run: (input, actions) => add("media", input, actions),
  }),
  defineTool({
    name: "add_game",
    title: "Add a game",
    description:
      "Adds a game. How it is launched can only be set by the person, inside Vee.",
    readOnly: false,
    schema: addGameSchema,
    run: (input, actions) => add("games", input, actions),
  }),
  defineTool({
    name: "update_title",
    title: "Update a title",
    description:
      "Changes the given fields of a title and keeps the others. To register what was watched, use log_progress, which also counts the hours.",
    readOnly: false,
    schema: updateMediaSchema,
    run: (input, actions) => update("media", input, actions),
  }),
  defineTool({
    name: "update_game",
    title: "Update a game",
    description:
      "Changes the given fields of a game and keeps the others. Archiving clears its launcher.",
    readOnly: false,
    schema: updateGameSchema,
    run: (input, actions) => update("games", input, actions),
  }),
  defineTool({
    name: "log_progress",
    title: "Log progress",
    description:
      "Registers what was watched, in episodes or in minutes, and counts it in the watch history.",
    readOnly: false,
    schema: progressSchema,
    run: async ({ uid, episodes, minutes }, actions) => {
      const found = await findItem(uid);
      if (!found.ok) return { error: found.error };
      const { item } = found;
      if (item.domain !== "media")
        return { error: "Only titles have progress, not games" };
      if (item.status === "archived")
        return { error: "This title is archived. Change its status first" };
      if (item.type === "Film" && minutes === undefined)
        return { error: "The progress of a film is in minutes" };

      const next =
        minutes === undefined
          ? stepEpisodes(item, episodes ?? 0)
          : stepMinutes(item, minutes);
      const result = await trackProgress({ item, next, ...actions });
      return result.ok ? { result: present(next) } : { error: result.error };
    },
  }),
];

export const toDefinitions = (): McpToolDefinition[] =>
  LIBRARY_TOOLS.map(({ name, title, description, readOnly, schema }) => ({
    name,
    title,
    description,
    inputSchema: z.toJSONSchema(schema, { io: "input" }),
    annotations: {
      readOnlyHint: readOnly,
      destructiveHint: false,
      openWorldHint: false,
    },
  }));

export const runTool = async (
  name: string,
  input: unknown,
  actions: ToolActions,
): Promise<McpAnswer> =>
  LIBRARY_TOOLS.find((tool) => tool.name === name)?.run(input, actions) ?? {
    error: "Unknown tool",
  };
