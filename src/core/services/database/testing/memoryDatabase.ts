import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const SOURCE = "src-tauri/src/lib.rs";

export const readMigrations = () => {
  const source = readFileSync(SOURCE, "utf8");
  const statements = source.matchAll(
    /sql: (?:"([^"]+)"|include_str!\("\.\.\/([^"]+)"\))/g,
  );
  return [...statements].map(([, inline, file]) =>
    file ? readFileSync(`src-tauri/${file}`, "utf8") : inline,
  );
};

export const createMemoryDatabase = (migrations = readMigrations()) => {
  const sqlite = new DatabaseSync(":memory:");
  migrations.forEach((migration) => sqlite.exec(migration));

  const bind = (values: unknown[] = []) =>
    Object.fromEntries(
      values.map((value, index) => [`$${index + 1}`, value]),
    ) as Record<string, string | number | null>;

  return {
    sqlite,
    select: async (query: string, values?: unknown[]) =>
      sqlite.prepare(query).all(bind(values)),
    execute: async (query: string, values?: unknown[]) => {
      const result = sqlite.prepare(query).run(bind(values));
      return {
        rowsAffected: Number(result.changes),
        lastInsertId: Number(result.lastInsertRowid),
      };
    },
  };
};
