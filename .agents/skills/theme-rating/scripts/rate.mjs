// Run from the repository root with node --import tsx. Writes only to stdout.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { IN_PROGRESS_THEMES, PUBLISHED_THEMES } from '../../../../themes/index.ts';
import { scorecard, template } from './scorecard.ts';

try {
  const [action, arg, kit, ...extra] = process.argv.slice(2);
  if (!arg || extra.length || !(action === 'init' || (action === 'score' && kit === undefined))) {
    throw new Error('Use init <theme> [<kit>] or score <card.json>');
  }
  const input = action === 'score' ? JSON.parse(readFileSync(arg, 'utf8')) : null;
  const id = action === 'score' ? input?.theme : arg;
  const pack = [...PUBLISHED_THEMES, ...IN_PROGRESS_THEMES].find((p) => p.id === id);
  if (!pack) throw new Error(`Unknown authored theme: ${id}`);
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const result = action === 'score' ? scorecard(pack, revision, input) : template(pack, revision, kit);
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error instanceof z.ZodError ? z.prettifyError(error) : error.message);
  process.exitCode = 1;
}
