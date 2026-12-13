import { AccountProvider } from "@/modules/account/providers";
import { McpProvider } from "@/modules/mcp/providers";
import {
  ItemsProvider,
  LanguageProvider,
  ThemeProvider,
} from "@/modules/shell/providers";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";

export function GlobalProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <LanguageProvider>
        <AccountProvider>
          <ThemeProvider>
            <ItemsProvider>
              <McpProvider>{children}</McpProvider>
            </ItemsProvider>
          </ThemeProvider>
        </AccountProvider>
      </LanguageProvider>
    </AppStoreProvider>
  );
}
