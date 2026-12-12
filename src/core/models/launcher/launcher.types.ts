export interface LaunchCommand {
  program: string;
  args: string[];
  rom?: string;
}

export type PickedFileKind = "program" | "rom";

export interface ILauncherModels {
  launchGame: (command: LaunchCommand) => Promise<void>;
  pickFile: (kind: PickedFileKind) => Promise<string | null>;
}
