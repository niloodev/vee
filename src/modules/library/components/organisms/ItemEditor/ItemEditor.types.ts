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
export type GameFieldsProps = ItemFieldsProps<IGameItem>;
