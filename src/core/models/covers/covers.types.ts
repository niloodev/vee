import type { COVER_SOURCES } from "./covers.constants";

export type CoverKind = "film" | "series" | "game" | "other";
export type CoverShape = "cover" | "icon";
export type CoverSourceId = keyof typeof COVER_SOURCES;

export interface CoverKeys {
  tmdbToken: string;
  steamGridDbKey: string;
}

export interface CoverSourceInfo {
  name: string;
  /** What the source has, by kind of item. */
  offers: Partial<Record<CoverKind, readonly CoverShape[]>>;
  key?: keyof CoverKeys;
}

export interface CoverQuery {
  kind: CoverKind;
  shape: CoverShape;
  title: string;
  keys: CoverKeys;
  sources: CoverSourceId[];
}

export interface CoverCandidate {
  id: string;
  title: string;
  year?: number;
  thumb: string;
  image: string;
}

export type CoverFailure = "missingKey" | "invalidKey" | "tooMany" | "failed";

export interface CoverSearchResult {
  candidates: CoverCandidate[];
  /** Why part of the sources did not answer, when the others did. */
  failure?: CoverFailure;
}

export type SearchSource = (query: CoverQuery) => Promise<CoverCandidate[]>;

export interface ICoverModels {
  searchCovers: (query: CoverQuery) => Promise<CoverSearchResult>;
  fetchImage: (url: string) => Promise<Blob>;
  openImageSearch: (query: string) => Promise<void>;
}
