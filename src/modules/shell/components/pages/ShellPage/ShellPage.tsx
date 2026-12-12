"use client";

import { DashboardSide } from "@/modules/shell/components/organisms";

import { useShellPage } from "./ShellPage.hook";
import { LibraryLoadError } from "./subcomponents";

export function ShellPage() {
  const { activeModule, activeTabId, libraryFailed, retry } = useShellPage();
  const ModulePage = activeModule.Page;

  return (
    <div
      data-domain={activeModule.domain}
      className="flex min-h-0 flex-1 overflow-hidden"
    >
      <DashboardSide />
      {libraryFailed ? (
        <LibraryLoadError onRetry={retry} />
      ) : (
        <ModulePage activeTabId={activeTabId} />
      )}
    </div>
  );
}
