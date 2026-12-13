import { describe, expect, it } from 'vitest';
import { PUBLISHED_THEMES } from '@themes/index';
import { scorecard, template } from '../.agents/skills/theme-rating/scripts/scorecard';

const pack = {
  id: 'example', version: '1.0.0', defaults: { siteKit: 'studio' },
  siteKits: [{ id: 'classes' }, { id: 'studio' }, { id: 'shop' }]
};
const revision = 'example-revision';
const mark = (score: number) => ({ score, evidence: 'Example observation' });
const kit = (score: number) => ({
  goal: 'Find the next class', design: mark(score), journey: mark(score), content: mark(score),
  editing: mark(score), interaction: mark(score)
});
const pass = { result: 'pass', evidence: 'Example check' };

function example() {
  return {
    ...template(pack, revision),
    checks: { access: pass, honesty: pass, operation: pass, owner: pass },
    kits: {
      classes: kit(7),
      studio: { ...kit(9), content: mark(8), editing: mark(8) },
      shop: { ...kit(8), design: mark(9) }
    },
    system: { identity: mark(9), flexibility: mark(8), adaptability: mark(8) },
    breadth: { service: mark(2), catalogue: mark(1), portfolio: mark(2), publication: mark(1), programme: mark(1) }
  };
}

describe('theme rating v1', () => {
  it('includes the actual published kits and rejects an unreviewed card', () => {
    for (const theme of PUBLISHED_THEMES) {
      const card = template(theme, revision);
      expect(Object.keys(card.kits)).toEqual(theme.siteKits!.map((k) => k.id));
      expect(() => scorecard(theme, revision, card)).toThrow();
    }
  });

  it('uses the designated default, all kits and the weakest, rounding only after weighting', () => {
    expect(scorecard(pack, revision, example())).toMatchObject({
      kits: { classes: 7, studio: 8.65, shop: 8.25 }, breadth: 7, defaultKit: 'studio',
      weakest: ['classes'], mean: 7.97, kitBlend: 7.9, rating: 8.11
    });
  });

  it('shows every weakest kit and includes the default even when it ties for last', () => {
    const card = { ...example(), kits: { classes: kit(6), studio: kit(6), shop: kit(9) } };
    expect(scorecard(pack, revision, card)).toMatchObject({
      defaultKit: 'studio', weakest: ['classes', 'studio'], mean: 7, kitBlend: 6.5, rating: 7.63
    });
  });

  it('scores one requested kit without extrapolating to the theme', () => {
    const card = { ...template(pack, revision, 'classes'), checks: example().checks, kits: { classes: kit(7) } };
    const result = scorecard(pack, revision, card);
    expect(result.kits).toEqual({ classes: 7 });
    expect(result).not.toHaveProperty('rating');
    expect(() => template(pack, revision, 'absent')).toThrow('Unknown site kit');
  });

  it('allows a single-kit theme, including zero marks supported by evidence', () => {
    const one = { ...pack, siteKits: [{ id: 'studio' }] };
    const card = { ...example(), kits: { studio: kit(0) } };
    expect(scorecard(one, revision, card)).toMatchObject({ kitBlend: 0, rating: 5.35 });
  });

  it('refuses stale or incomplete evidence, extra or missing kits, bad marks and blockers', () => {
    const card = example();
    for (const invalid of [
      { revision: 'older' }, { version: '0.1.0' }, { defaultKit: 'shop' }, { rubric: 2 }, { kits: { studio: kit(10) } },
      { kits: { ...card.kits, extra: kit(9) } }, { system: { ...card.system, identity: mark(8.5) } },
      { breadth: { ...card.breadth, publication: mark(3) } }, { breadth: { service: mark(2) } },
      { system: { ...card.system, adaptability: { score: 9, evidence: ' ' } } },
      { checks: { ...card.checks, operation: { ...pass, result: 'blocked' } } }
    ]) expect(() => scorecard(pack, revision, { ...card, ...invalid })).toThrow();
  });
});
