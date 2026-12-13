/**
 * A theme as a release, the way the Builder's own `npm run build:packs` makes one: the pack and its font files
 * (buildPack), its sample pictures as WebP (buildPackMedia), and optionally its thumbnails. This repository's build,
 * tests and tools all make releases through here, so the media they carry is the media the app gets.
 */
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { buildPack, buildPackMedia } from '@builder/main/packs/build';
import { packMediaRecords } from './media';

/** The pack as the app registers it, with its sample pictures listed (measured from their sources, no files made). */
export function packOf(authored: AuthoredPack, root: string): { pack: ThemePack; files: Map<string, string> } {
  const { pack, files } = buildPack(authored, root);
  return { pack: { ...pack, ...(authored.media?.length ? { media: packMediaRecords(authored.media) } : {}) }, files };
}

/** The pack, its font files, and its sample pictures made into the release's WebP files. */
export async function releaseOf(authored: AuthoredPack, root: string): Promise<{ pack: ThemePack; files: Map<string, string>; bytes: Map<string, Buffer> }> {
  const { pack, files } = buildPack(authored, root);
  const { media, bytes } = await buildPackMedia(authored);
  return { pack: { ...pack, ...(media.length ? { media } : {}) }, files, bytes };
}

/**
 * The sample pictures `release` lists but does not carry, by ID: each would draw as a hole in a thumbnail, cover or
 * capture, so drawing refuses a release with any (releasePreviews, drawKitPictures).
 */
export function absentMedia(release: { pack: Pick<ThemePack, 'media'>; bytes: ReadonlyMap<string, Buffer> }): string[] {
  return (release.pack.media ?? []).filter((m) => !release.bytes.has(m.file)).map((m) => m.id);
}

/**
 * A release failure as one line that names the theme and, when the fault is in one component, that component: the
 * loader reports a malformed component by its place in the list (`components.12.properties…`), which is turned into
 * its ID, so a red build says where to look.
 */
export function releaseFailure(authored: AuthoredPack, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const named = message.replace(/(?<=malformed at )components\.(\d+)\b/, (at, index: string) => {
    const componentId = authored.components[Number(index)]?.componentId;
    return componentId ? `${at} (${componentId})` : at;
  });
  return `${authored.id}: ${named}`;
}
