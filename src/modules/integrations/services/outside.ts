import { getLinks } from "@/core/controllers/integrations";
import { CONNECTORS } from "@/modules/integrations/connectors";
import type { Connector } from "@/modules/integrations/integrations.types";
import type { OutsideLink } from "@/modules/library/store/librarySlice";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

import { integrationOf } from "./work";

const linksOf = async (store: AppStoreApi, { id, outside }: Connector) => {
  if (!outside || !integrationOf(store, id)) return [];
  const stored = await getLinks(id);
  if ("error" in stored) return [];
  return stored.payload.flatMap(
    ({ itemUid, externalId }): [string, OutsideLink][] =>
      itemUid === null
        ? []
        : [
            [
              itemUid,
              {
                label: outside.label,
                open: async () => {
                  const { data } = store.getState().items;
                  const item = data.find(({ uid }) => uid === itemUid);
                  return item ? outside.open(externalId, item) : null;
                },
              },
            ],
          ],
  );
};

/** Tells the library which items can be opened in the service they came from. */
export async function refreshOutsideLinks(store: AppStoreApi): Promise<void> {
  const lists = await Promise.all(
    CONNECTORS.map((connector) => linksOf(store, connector)),
  );
  store.getState().setOutsideLinks(Object.fromEntries(lists.flat()));
}
