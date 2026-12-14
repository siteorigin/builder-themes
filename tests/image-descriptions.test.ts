/**
 * A picture chosen into an empty image field takes its own description, so no theme writes one where it has no
 * picture: see `descriptionProblems` (helpers/theme-checks.ts).
 */
import { describe, expect, it } from 'vitest';
import { THEMES } from '@themes/index';
import { descriptionProblems } from './helpers/theme-checks';

describe('image descriptions', () => {
  it.each(THEMES.map((t) => [t.id, t] as const))('%s describes no picture it does not have', (_id, theme) => {
    expect(descriptionProblems(theme)).toEqual([]);
  });
});
