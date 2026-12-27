import { getDatabase } from "@/core/services/database";

import { integrationSchema, linkSchema } from "./integrations.schemas";
import {
  IIntegration,
  IIntegrationModels,
  IntegrationRow,
} from "./integrations.types";

const toIntegration = (row: IntegrationRow): IIntegration =>
  integrationSchema.parse({
    ...row,
    autoSync: row.autoSync === 1,
    imported: row.imported === 1,
    needsReconnect: row.needsReconnect === 1,
    staleNotified: row.staleNotified === 1,
  });

const getIntegrations: IIntegrationModels["getIntegrations"] = async () => {
  const database = await getDatabase();
  const rows = await database.select<IntegrationRow[]>(
    `SELECT service, accountId, accountName, access, autoSync, imported,
            lastSyncAt, needsReconnect, staleNotified
     FROM integrations`,
  );
  return rows.map(toIntegration);
};

const saveIntegration: IIntegrationModels["saveIntegration"] = async (
  integration,
) => {
  const database = await getDatabase();
  await database.execute(
    `INSERT INTO integrations (service, accountId, accountName, access, autoSync,
                               imported, lastSyncAt, needsReconnect, staleNotified)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT(service) DO UPDATE SET
       accountId = excluded.accountId,
       accountName = excluded.accountName,
       access = excluded.access,
       autoSync = excluded.autoSync,
       imported = excluded.imported,
       lastSyncAt = excluded.lastSyncAt,
       needsReconnect = excluded.needsReconnect,
       staleNotified = excluded.staleNotified`,
    [
      integration.service,
      integration.accountId,
      integration.accountName,
      integration.access,
      Number(integration.autoSync),
      Number(integration.imported),
      integration.lastSyncAt,
      Number(integration.needsReconnect),
      Number(integration.staleNotified),
    ],
  );
  return integration;
};

const deleteIntegration: IIntegrationModels["deleteIntegration"] = async (
  service,
) => {
  const database = await getDatabase();
  await database.execute("DELETE FROM integration_links WHERE service = $1", [
    service,
  ]);
  await database.execute("DELETE FROM integrations WHERE service = $1", [
    service,
  ]);
};

const getLinks: IIntegrationModels["getLinks"] = async (service) => {
  const database = await getDatabase();
  const rows = await database.select<unknown[]>(
    `SELECT service, externalId, itemUid, seen, written, total
     FROM integration_links WHERE service = $1`,
    [service],
  );
  return rows.map((row) => linkSchema.parse(row));
};

const saveLink: IIntegrationModels["saveLink"] = async (link) => {
  const database = await getDatabase();
  await database.execute(
    `INSERT INTO integration_links (service, externalId, itemUid, seen, written, total)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT(service, externalId) DO UPDATE SET
       itemUid = excluded.itemUid,
       seen = excluded.seen,
       written = excluded.written,
       total = excluded.total`,
    [
      link.service,
      link.externalId,
      link.itemUid,
      link.seen,
      link.written,
      link.total,
    ],
  );
  return link;
};

const clearLinks: IIntegrationModels["clearLinks"] = async () => {
  const database = await getDatabase();
  await database.execute("DELETE FROM integration_links");
  await database.execute("UPDATE integrations SET imported = 0");
};

export {
  clearLinks,
  deleteIntegration,
  getIntegrations,
  getLinks,
  saveIntegration,
  saveLink,
};
