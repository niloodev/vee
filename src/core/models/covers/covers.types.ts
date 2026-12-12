export type CoverKind = "film" | "series" | "game";

export interface CoverKeys {
  tmdbToken: string;
  steamGridDbKey: string;
}

export interface CoverQuery {
  kind: CoverKind;
  title: string;
  keys: CoverKeys;
}

export interface CoverCandidate {
  id: string;
  title: string;
  year?: number;
  thumb: string;
  image: string;
}

export type CoverFailure = "missingKey" | "invalidKey" | "tooMany" | "failed";

export interface ICoverModels {
  searchCovers: (query: CoverQuery) => Promise<CoverCandidate[]>;
  fetchImage: (url: string) => Promise<Blob>;
}
