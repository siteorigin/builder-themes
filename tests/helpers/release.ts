/** A theme made into a release in a temporary folder and loaded back through the Builder's own pack loader. */
import { join } from 'node:path';
import type { AuthoredPack, ThemePack } from '@catalogue/pack';
import { writeRelease } from '@builder/main/packs/build';
import { loadPackDir } from '@builder/main/packs/loader';
import { releaseOf } from '../../shared/release';

/** The release written under `root` and loaded as a bundled theme is: what the app registers. */
export async function loadedRelease(authored: AuthoredPack, root: string): Promise<ThemePack> {
  const { pack, files, bytes } = await releaseOf(authored, process.cwd());
  const dir = join(root, pack.id);
  writeRelease(dir, pack, files, bytes);
  return (await loadPackDir(dir, { dir: root, source: 'bundled' })).pack;
}
