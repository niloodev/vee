import { Button, Select } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "../../ServiceCard.messages";
import type { ConnectRowProps } from "./ConnectRow.types";

/** The first step, with the account to use when this computer has more than one. */
export function ConnectRow({
  label,
  accounts,
  accountId,
  isOutside,
  onAccount,
  onConnect,
}: ConnectRowProps) {
  const t = useText();

  return (
    <div className="flex flex-wrap items-end gap-3">
      {accounts.length > 0 && (
        <div className="w-56">
          <Select
            label={t(messages.account)}
            options={accounts.map(({ accountId: value, accountName }) => ({
              value,
              label: accountName || value,
            }))}
            value={accountId ?? accounts[0].accountId}
            onChange={(event) => onAccount(event.target.value)}
          />
        </div>
      )}
      <Button
        variant="primary"
        icon={isOutside && <Icon name="externalLink" size={15} />}
        onClick={onConnect}
      >
        {t(label)}
      </Button>
    </div>
  );
}
