"use client";

import { useEffect } from "react";

import { getItems } from "@/core/controllers/items";
import { useApp } from "@/modules/shell/store/appSlice";

export function useItemsProvider() {
  const { setItems, setItemsStatus } = useApp();

  useEffect(() => {
    let active = true;

    getItems().then((result) => {
      if (!active) return;
      if ("error" in result) setItemsStatus("error");
      else setItems(result.payload);
    });

    return () => {
      active = false;
    };
  }, [setItems, setItemsStatus]);
}
