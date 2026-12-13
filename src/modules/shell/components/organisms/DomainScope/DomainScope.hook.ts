import { useActiveModule } from "@/modules/shell/hooks/useActiveModule";

export function useDomainScope() {
  const { activeModule } = useActiveModule();
  return { domain: activeModule.domain };
}
