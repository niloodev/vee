"use client";

import { useEffect } from "react";

import { getItems } from "@/core/controllers/items";
import { loadMonthMinutes } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

export function useItemsProvider() {
  const { setItems, setItemsStatus, setMonthMinutes } = useApp();

  useEffect(() => {
    let active = true;

    getItems().then((result) => {
      if (!active) return;
      if ("error" in result) setItemsStatus("error");
      else setItems(result.payload);
    });

    loadMonthMinutes({ setMonthMinutes });

    return () => {
      active = false;
    };
  }, [setItems, setItemsStatus, setMonthMinutes]);
}
