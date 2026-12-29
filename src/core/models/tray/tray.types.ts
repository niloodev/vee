export interface TrayChoice {
  /** Whether closing the window leaves Vee next to the clock. */
  staysOpen: boolean;
  openLabel: string;
  quitLabel: string;
}

export interface ITrayModels {
  setTray: (choice: TrayChoice) => Promise<void>;
  showWindow: () => Promise<void>;
}
