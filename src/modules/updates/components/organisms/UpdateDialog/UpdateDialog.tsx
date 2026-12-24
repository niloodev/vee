"use client";

import {
  Alert,
  Button,
  Dialog,
  Heading,
  List,
  ProgressBar,
} from "@niloodev/frog-ui";

import { updateMessages } from "@/modules/updates/updates.messages";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { pageTitle, whenClosed } from "@/shared/utils";

import { messages } from "./UpdateDialog.messages";
import { useUpdateDialog } from "./UpdateDialog.hook";

export function UpdateDialog() {
  const t = useText();
  const {
    isOpen,
    currentVersion,
    version,
    notes,
    percent,
    error,
    step,
    isWorking,
    isDownloading,
    isInstalling,
    installRef,
    install,
    openReleases,
    close,
    cancel,
  } = useUpdateDialog();

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open={isOpen}
      onOpenChange={whenClosed(close)}
      dismissible={!isWorking}
      finalFocus={pageTitle}
      title={t(messages.title)}
      description={t(messages.versions(currentVersion, version))}
      size="md"
      footer={
        <div className="flex flex-1 flex-col gap-4">
          {error && (
            <Alert
              tone="danger"
              action={
                <Button variant="secondary" size="sm" onClick={openReleases}>
                  {t(updateMessages.openReleases)}
                </Button>
              }
            >
              {t(error)}
            </Alert>
          )}
          {step && (
            <ProgressBar
              label={t(step)}
              value={percent}
              valueText={percent !== undefined}
            />
          )}
          {!error && !isWorking && (
            <Alert tone="info">{t(messages.saveFirst)}</Alert>
          )}
          <div className="flex justify-end gap-2">
            {isDownloading ? (
              <Button variant="ghost" onClick={cancel}>
                {t(messages.cancel)}
              </Button>
            ) : (
              <Button variant="ghost" onClick={close} disabled={isInstalling}>
                {t(messages.later)}
              </Button>
            )}
            <Button
              ref={installRef}
              variant="primary"
              icon={<Icon name="download" size={15} />}
              onClick={install}
              loading={isWorking}
            >
              {t(error ? messages.retry : messages.update)}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p role="status" className="sr-only">
          {step && t(step)}
        </p>

        {notes.length === 0 && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-[13px] leading-relaxed text-text-body">
              {t(messages.noNotes)}
            </p>
            {!error && (
              <Button variant="secondary" size="sm" onClick={openReleases}>
                {t(updateMessages.openReleases)}
              </Button>
            )}
          </div>
        )}
        {notes.map((section, index) => (
          <section key={index} className="flex flex-col gap-2">
            {section.title && (
              <Heading level={3} size="sm" lang={section.lang}>
                {t(section.title)}
              </Heading>
            )}
            <List lang="en" items={section.items} />
          </section>
        ))}
      </div>
    </Dialog>
  );
}
