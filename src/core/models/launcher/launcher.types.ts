export interface LaunchCommand {
  program: string;
  args: string[];
  rom?: string;
}

export interface ILauncherModels {
  launchGame: (command: LaunchCommand) => Promise<void>;
  pickRom: () => Promise<string | null>;
}
