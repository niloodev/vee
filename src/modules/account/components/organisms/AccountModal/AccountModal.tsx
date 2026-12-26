"use client";

import { AlertDialog, Button, Dialog, Tabs } from "@niloodev/frog-ui";
import type { ReactNode } from "react";

import { IntegrationsPanel } from "@/modules/integrations/components/organisms";
import { countOf, ITEM_NOUN } from "@/modules/library/library.utils";
import { ImportDialog } from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { useApp } from "@/modules/shell/store/appSlice";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { ACCOUNT_TABS } from "./AccountModal.constants";
import { messages } from "./AccountModal.messages";
import { useAccountModal } from "./AccountModal.hook";
import type { AccountTab } from "./AccountModal.types";
import {
  AboutTab,
  CoversTab,
  DataTab,
  GamesTab,
  McpTab,
  ProfileTab,
  ThemeTab,
} from "./subcomponents";

function AccountModalContent() {
  const t = useText();
  const {
    draft,
    hasChanges,
    tab,
    selectTab,
    isSaving,
    setField,
    setAccent,
    setLanguage,
    toggleMcp,
    regenKey,
    saveExport,
    importFile,
    setImportFile,
    closeImport,
    isClearing,
    askToClear,
    cancelClear,
    clearItems,
    replayWelcome,
    save,
    close,
    isLeaving,
    discard,
    stay,
    itemCount,
  } = useAccountModal();

  const panels: Record<AccountTab, ReactNode> = {
    profile: (
      <ProfileTab draft={draft} setField={setField} setLanguage={setLanguage} />
    ),
    integrations: (
      <div className="flex flex-col gap-6">
        <IntegrationsPanel />
        <CoversTab draft={draft} setField={setField} />
      </div>
    ),
    games: <GamesTab draft={draft} setField={setField} />,
    theme: <ThemeTab draft={draft} setAccent={setAccent} />,
    mcp: <McpTab draft={draft} onToggle={toggleMcp} onRegen={regenKey} />,
    data: (
      <DataTab
        itemCount={itemCount}
        onExport={saveExport}
        onImport={setImportFile}
        onClear={askToClear}
        onReplay={replayWelcome}
      />
    ),
    about: <AboutTab draft={draft} setField={setField} />,
  };

  return (
    <>
      <Dialog
        closeLabel={t(frogMessages.closeDialog)}
        open
        onOpenChange={whenClosed(close)}
        title={t(messages.settingsDialog)}
        size="lg"
        footer={
          <div className="flex items-center gap-3">
            <div className="ml-auto flex gap-2">
              <Button variant="ghost" onClick={close}>
                {t(hasChanges ? messages.cancel : messages.close)}
              </Button>
              <Button
                variant="primary"
                icon={<Icon name="check" size={15} />}
                onClick={save}
                loading={isSaving}
              >
                {t(messages.save)}
              </Button>
            </div>
          </div>
        }
      >
        <Tabs
          label={t(messages.sections)}
          value={tab}
          onValueChange={selectTab}
          items={ACCOUNT_TABS.map((item) => ({
            value: item.id,
            label: t(item.label),
            icon: <Icon name={item.icon} size={15} />,
            content: (
              <div className="min-h-[24rem] pt-4">{panels[item.id]}</div>
            ),
          }))}
        />
      </Dialog>
      {importFile && <ImportDialog file={importFile} onClose={closeImport} />}
      <AlertDialog
        tone="danger"
        open={isLeaving}
        title={t(messages.discardDialog)}
        confirmLabel={t(messages.discard)}
        cancelLabel={t(messages.keepEditing)}
        onConfirm={discard}
        onOpenChange={whenClosed(stay)}
      >
        {t(messages.discardQuestion)}
      </AlertDialog>
      <AlertDialog
        tone="danger"
        cancelLabel={t(frogMessages.cancel)}
        open={isClearing}
        title={t(messages.clearLibrary)}
        confirmLabel={t(messages.clearLibrary)}
        onConfirm={clearItems}
        onOpenChange={whenClosed(cancelClear)}
      >
        {t(messages.clearQuestion(countOf(itemCount, ITEM_NOUN)))}
      </AlertDialog>
    </>
  );
}

export function AccountModal() {
  const { ui } = useApp();

  if (!ui.accountModalOpen) return null;

  return <AccountModalContent />;
}
