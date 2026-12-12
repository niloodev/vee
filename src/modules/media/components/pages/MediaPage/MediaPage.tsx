"use client";

import { LibraryPage } from "@/modules/library/components/pages";
import { mediaLibrary } from "@/modules/media/media.library";
import type { ModulePageProps } from "@/shared/types";

export function MediaPage({ activeTabId }: ModulePageProps) {
  return <LibraryPage config={mediaLibrary} activeTabId={activeTabId} />;
}
