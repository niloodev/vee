import type { StremioVideo } from "@/core/models/stremio";

/** One bit for each video: no title comes close to this. */
const MAX_BYTES = 64 * 1024;

/** Stops at the limit, because a few bytes can unfold into gigabytes. */
const inflate = async (text: string) => {
  const packed = Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
  const reader = new Blob([packed])
    .stream()
    .pipeThrough(new DecompressionStream("deflate"))
    .getReader();
  const bytes: number[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return bytes;
    if (bytes.length + value.length > MAX_BYTES) {
      await reader.cancel();
      throw new Error("Too many videos");
    }
    for (const byte of value) bytes.push(byte);
  }
};

/** The order Stremio counts the videos in. The specials are season 0. */
export const inOrderOf = (videos: StremioVideo[]) =>
  videos.toSorted(
    (a, b) =>
      a.season - b.season ||
      a.episode - b.episode ||
      a.released.localeCompare(b.released),
  );

/**
 * Reads which videos are marked as watched. The text is `{id of the last one}:{its place}:{bits}`, with
 * the bits compressed: the last one tells how much the list moved since, when an addon adds or removes videos.
 */
export async function readWatched(
  text: string,
  videos: StremioVideo[],
): Promise<ReadonlySet<string>> {
  const parts = text.split(":");
  const bits = parts.pop();
  const place = Number(parts.pop());
  const anchor = videos.findIndex(({ id }) => id === parts.join(":"));
  if (!bits || !Number.isInteger(place) || anchor < 0) return new Set();

  try {
    const bytes = await inflate(bits);
    const shift = place - 1 - anchor;
    const isMarked = (index: number) =>
      index >= 0 && ((bytes[index >> 3] ?? 0) >> (index & 7)) % 2 === 1;
    return new Set(
      videos.flatMap(({ id }, index) => (isMarked(index + shift) ? [id] : [])),
    );
  } catch {
    return new Set();
  }
}
