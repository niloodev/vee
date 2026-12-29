import { AccountProvider } from "@/modules/account/providers";
import { BackupsProvider } from "@/modules/backups/providers";
import { IntegrationsProvider } from "@/modules/integrations/providers";
import { McpProvider } from "@/modules/mcp/providers";
import {
  ItemsProvider,
  LanguageProvider,
  ThemeProvider,
} from "@/modules/shell/providers";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";
import { UpdatesProvider } from "@/modules/updates/providers";

export function GlobalProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <LanguageProvider>
        <AccountProvider>
          <ThemeProvider>
            <ItemsProvider>
              <McpProvider>
                <UpdatesProvider>
                  <IntegrationsProvider>
                    <BackupsProvider>{children}</BackupsProvider>
                  </IntegrationsProvider>
                </UpdatesProvider>
              </McpProvider>
            </ItemsProvider>
          </ThemeProvider>
        </AccountProvider>
      </LanguageProvider>
    </AppStoreProvider>
  );
}
