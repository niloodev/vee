import { AccountProvider } from "@/modules/account/providers";
import { BackupsProvider } from "@/modules/backups/providers";
import { IntegrationsProvider } from "@/modules/integrations/providers";
import { ShortcutsProvider } from "@/modules/library/providers";
import { McpProvider } from "@/modules/mcp/providers";
import {
  ItemsProvider,
  LanguageProvider,
  ThemeProvider,
  TrayProvider,
} from "@/modules/shell/providers";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";
import { UpdatesProvider } from "@/modules/updates/providers";

export function GlobalProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <LanguageProvider>
        <AccountProvider>
          <ThemeProvider>
            <TrayProvider>
              <ItemsProvider>
                <ShortcutsProvider>
                  <McpProvider>
                    <UpdatesProvider>
                      <IntegrationsProvider>
                        <BackupsProvider>{children}</BackupsProvider>
                      </IntegrationsProvider>
                    </UpdatesProvider>
                  </McpProvider>
                </ShortcutsProvider>
              </ItemsProvider>
            </TrayProvider>
          </ThemeProvider>
        </AccountProvider>
      </LanguageProvider>
    </AppStoreProvider>
  );
}
