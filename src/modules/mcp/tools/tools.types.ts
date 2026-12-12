import type { z } from "zod";

import type { McpAnswer } from "@/core/models/mcp";
import type { IItem } from "@/core/models/items";

export interface ToolActions {
  upsertItem: (item: IItem) => void;
  setMonthMinutes: (minutes: number) => void;
}

export interface LibraryTool {
  name: string;
  title: string;
  description: string;
  readOnly: boolean;
  schema: z.ZodType;
  run: (input: unknown, actions: ToolActions) => Promise<McpAnswer>;
}
