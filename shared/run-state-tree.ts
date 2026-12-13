/**
 * A digest of what a theme renders from: every file under `themes/<id>/` but its Markdown records (BRIEF.md,
 * REVIEW.md, a kit's README), read from the working tree. The showcase stamps it into the site it serves
 * (`showcase-revision.json`), and a gate packet (shared/run-state-io.ts) refuses a preview whose stamp is not the
 * digest of the tree the author is being asked about, so a server left running from another revision can't stand in.
 *
 * Node built-ins only, so a hook can load it under plain `node`.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const REVISION_FILE = 'showcase-revision.json';

export interface ShowcaseStamp {
  theme: string;
  starter: string | null;
  variation: string | null;
  tree: string;
}

function walk(dir: string, rel: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(join(dir, entry.name), path, out);
    else if (entry.isFile() && !entry.name.endsWith('.md') && entry.name !== '.DS_Store') out.push(path);
  }
}

export function themeTreeDigest(root: string, theme: string): string {
  const dir = join(root, 'themes', theme);
  const files: string[] = [];
  walk(dir, '', files);
  const hash = createHash('sha256');
  for (const f of files.sort()) {
    hash.update(f);
    hash.update('\0');
    hash.update(readFileSync(join(dir, f)));
    hash.update('\0');
  }
  return hash.digest('hex');
}
