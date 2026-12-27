export interface LaunchCommand {
  program: string;
  args: string[];
}

export interface ILauncherModels {
  launchGame: (command: LaunchCommand) => Promise<void>;
}
