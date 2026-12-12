import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";
import { useApp } from "@/modules/shell/store/appSlice";

export function useShellPage() {
  const { items } = useApp();
  const { activeModule, activeTabId } = useActiveModule();

  return {
    activeModule,
    activeTabId,
    libraryFailed: items.status === "error",
    retry: () => window.location.reload(),
  };
}
