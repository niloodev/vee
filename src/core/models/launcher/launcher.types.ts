export interface LaunchCommand {
  program: string;
  args: string[];
  /** The game, so its window keeps the icon of its shortcut on the taskbar. */
  uid?: string;
}

export interface ILauncherModels {
  launchGame: (command: LaunchCommand) => Promise<void>;
}
