"use client";

import { useEffect, useEffectEvent, useRef } from "react";

import type { AvailableUpdate } from "@/core/models/updates";
import { hideNewsNotice, useNewsNotice } from "@/modules/updates/hooks";
import { lookForUpdate, readAppRelease } from "@/modules/updates/services";
import { useApp } from "@/modules/shell/store/appSlice";

import { CHECK_EVERY } from "./UpdatesProvider.constants";

/** Looks for a newer version when the app opens and once a day, if the account allows it. A failure here is silent. */
export function useUpdatesProvider() {
  const { account, updates, setAppRelease, setUpdateState } = useApp();
  const showNewsNotice = useNewsNotice();
  const announced = useRef<string | null>(null);
  const { isDialogOpen } = updates;
  const isOn =
    (updates.app?.canUpdate ?? false) && (account.data?.checkUpdates ?? false);
  const { status } = updates.state;
  const isBusy = status === "downloading" || status === "installing";

  const announce = ({ version }: AvailableUpdate) => {
    if (announced.current === version) return;
    announced.current = version;
    if (!isDialogOpen) showNewsNotice(version);
  };

  const showResult = useEffectEvent((update: AvailableUpdate | null) => {
    if (isBusy) return;
    if (update) announce(update);
    else hideNewsNotice();
    setUpdateState(
      update ? { status: "available", update } : { status: "current" },
    );
  });

  const canLook = useEffectEvent(() => !isBusy);

  useEffect(() => {
    let active = true;
    readAppRelease().then((result) => {
      if (!active) return;
      if (result.ok) setAppRelease(result.app);
      else
        setUpdateState({ status: "failed", error: result.error, update: null });
    });
    return () => {
      active = false;
    };
  }, [setAppRelease, setUpdateState]);

  useEffect(() => {
    if (isDialogOpen) hideNewsNotice();
  }, [isDialogOpen]);

  useEffect(() => {
    if (!isOn) return;
    let active = true;
    const look = async () => {
      if (!canLook()) return;
      const result = await lookForUpdate();
      if (active && result.ok) showResult(result.update);
    };
    void look();
    const timer = setInterval(look, CHECK_EVERY);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isOn]);
}
