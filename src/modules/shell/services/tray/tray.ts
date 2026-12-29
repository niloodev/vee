import { setTray } from "@/core/controllers/tray";

/** Tells the icon next to the clock its language and what closing the window does. A failure leaves both as they were. */
export async function updateTray(
  staysOpen: boolean,
  openLabel: string,
  quitLabel: string,
): Promise<void> {
  await setTray({ staysOpen, openLabel, quitLabel });
}
