import type { FilledFields } from "@/modules/library/rules";
import type { IProgram } from "@/core/models/installed";
import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import type { DomainId } from "@/shared/types";

export interface ItemEditorProps {
  domain: DomainId;
  item?: IItem;
  onClose: () => void;
}

export type ChangeDraft<T extends IItem = IItem> = (change: Partial<T>) => void;

export interface ItemFieldsProps<T extends IItem> {
  draft: T;
  change: ChangeDraft<T>;
}

export type MediaFieldsProps = ItemFieldsProps<IMediaItem>;
export interface PickedProgram extends IProgram {
  name?: string;
}

export interface GameFieldsProps extends ItemFieldsProps<IGameItem> {
  onPickProgram: (program: PickedProgram) => void;
}

export interface EditorChanges {
  changes: Partial<IItem>;
  /** What Vee filled in by itself, which another program can replace. */
  filled: FilledFields;
}
