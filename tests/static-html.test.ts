/**
 * A published theme's release is signed only with the static-HTML attestations its reviewed baseline holds
 * (shared/static-html.ts): an unchanged attestation signs, and a changed or new one, or a reviewed one the release no
 * longer records, stops signing until the baseline is changed to hold it. Foundation under another ID stands in for a
 * published theme, its components attested as the Builder declares Foundation's.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { StaticHtmlRow } from '@catalogue/pack';
import { FOUNDATION_PACK } from '@themes/index';
import { STATIC_HTML_CHECKS } from '@builder-scripts/packs/locked-releases';
import { packOf } from '../shared/release';
import { smokeTheme } from '../shared/sopack';
import { attest, baselineFile, declarationFile, smokeAttestations, stopsSigning, themeAttestations, unreviewed, type Attestations, type StaticHtmlRecord } from '../shared/static-html';

vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const dirs: string[] = [];
afterAll(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

const theme = smokeTheme(FOUNDATION_PACK);
const { pack } = packOf(theme, process.cwd());
const declared = { 'hero.split': 'static', 'shell.header': 'header', 'logos.strip': 'ticker' } as const;
const record = await attest(pack, declared);
const manifest = { id: pack.id, components: pack.components, staticHtml: { ...record } };
const reviewed = (baseline: StaticHtmlRecord, file = 'themes/sopack-smoke/static-html.json'): Attestations => ({ declared, reviewed: async () => baseline, baseline: file });
const row = (r: StaticHtmlRow, change: Partial<StaticHtmlRow>) => ({ ...r, ...change });
const OTHER = 'f'.repeat(64);

describe('the reviewed baseline', () => {
  it('names nothing for an unchanged attestation, and each changed, new or dropped one', () => {
    expect(unreviewed(record, record)).toEqual([]);
    const split = record['hero.split'];
    expect(unreviewed(record, { ...record, 'hero.split': row(split, { shipped: OTHER }) })).toEqual(['hero.split changed its shipped since it was reviewed.']);
    expect(unreviewed(record, { ...record, 'hero.split': row(split, { unmarked: OTHER }) })).toEqual(['hero.split changed its unmarked since it was reviewed.']);
    expect(unreviewed(record, { ...record, 'hero.split': row(split, { check: 'header' }) })).toEqual(['hero.split changed its check since it was reviewed (static → header).']);
    expect(unreviewed(record, { ...record, 'cta.banner': row(split, {}) })).toEqual(['cta.banner is attested as static, and the baseline holds no review of it.']);
    const { 'hero.split': _, ...dropped } = record;
    expect(unreviewed(record, dropped)).toEqual(['hero.split is no longer attested, and the baseline still holds it: take it out of the baseline.']);
    // Every difference, in component order.
    expect(unreviewed(dropped, { ...record, 'logos.strip': row(record['logos.strip'], { unmarked: OTHER }), 'cta.banner': row(split, {}) })).toEqual([
      'cta.banner is attested as static, and the baseline holds no review of it.',
      'hero.split is attested as static, and the baseline holds no review of it.',
      'logos.strip changed its unmarked since it was reviewed.'
    ]);
  });

  it('lets a release be signed when its attestations are the baseline’s', async () => {
    expect(await stopsSigning(manifest, reviewed(record))).toBeNull();
    // And a theme that attests nothing, against an empty baseline.
    expect(await stopsSigning({ ...manifest, staticHtml: undefined }, { declared: {}, reviewed: async () => ({}) })).toBeNull();
  });

  it('stops signing a changed attestation, and gives the rows to review and commit', async () => {
    const stale = { ...record, 'hero.split': row(record['hero.split'], { shipped: OTHER, unmarked: OTHER }) };
    const stop = await stopsSigning(manifest, reviewed(stale));
    expect(stop).toContain('hero.split changed its shipped, unmarked since it was reviewed.');
    expect(stop).toContain('commit these rows as themes/sopack-smoke/static-html.json');
    expect(stop).toContain(JSON.stringify(record, null, '\t'));
    const recheck = await stopsSigning(manifest, reviewed({ ...record, 'shell.header': row(record['shell.header'], { check: 'static' }) }));
    expect(recheck).toContain('shell.header changed its check since it was reviewed (static → header).');
  });

  it('stops signing a new attestation the baseline holds no review of', async () => {
    const { 'logos.strip': _, ...older } = record;
    expect(await stopsSigning(manifest, reviewed(older))).toContain('logos.strip is attested as ticker, and the baseline holds no review of it.');
    expect(await stopsSigning(manifest, reviewed({}))).toContain('hero.split is attested as static, and the baseline holds no review of it.');
  });

  it('stops signing a release that no longer attests a reviewed component, until the baseline drops it', async () => {
    const fewer = { ...declared } as Record<string, string>;
    delete fewer['logos.strip'];
    const { 'logos.strip': _, ...rest } = record;
    const withoutStrip = { ...manifest, staticHtml: rest };
    const stop = await stopsSigning(withoutStrip, { ...reviewed(record), declared: fewer as typeof declared });
    expect(stop).toContain('logos.strip is no longer attested, and the baseline still holds it: take it out of the baseline.');
    expect(await stopsSigning(withoutStrip, { ...reviewed(rest), declared: fewer as typeof declared })).toBeNull();
  });

  it('stops signing a release whose record is not what its declaration gives for its code, however valid the record', async () => {
    // A row for code the release ships, with its true digests, that the declaration does not attest: added to the
    // built pack.json, it would pass the loader's own check.
    const banner = (await attest(pack, { 'cta.banner': 'static' }))['cta.banner'];
    const added = { ...manifest, staticHtml: { ...record, 'cta.banner': banner } };
    expect(await stopsSigning(added, reviewed({ ...record, 'cta.banner': banner }))).toMatch(/does not record the static-HTML attestations its declaration gives.*cta\.banner/);
    // One field of a recorded row changed, each on its own, and a recorded row left out.
    for (const change of [{ check: 'header' }, { shipped: OTHER }, { unmarked: OTHER }] as const) {
      const staticHtml = { ...record, 'hero.split': row(record['hero.split'], change) };
      expect(await stopsSigning({ ...manifest, staticHtml }, reviewed(record))).toMatch(/does not record the static-HTML attestations/);
    }
    const { 'shell.header': _, ...partial } = record;
    expect(await stopsSigning({ ...manifest, staticHtml: partial }, reviewed(record))).toMatch(/does not record .*shell\.header is no longer attested/);
    // A row whose code changed after the record was made.
    const edited = { ...manifest, components: pack.components.map((c) => (c.componentId === 'hero.split' ? { ...c, source: `${c.source}\n<!-- edited -->\n` } : c)) };
    expect(await stopsSigning(edited, reviewed(record))).toMatch(/does not record .*hero\.split changed its shipped, unmarked/);
    // A declared check the code cannot be: the Builder's own reason.
    await expect(stopsSigning(manifest, { ...reviewed(record), declared: { ...declared, 'hero.centered': 'header' } })).rejects.toThrow(/not a header the plain-HTML header check reads/);
  });

  it('is read from the files committed beside a published theme, and a theme with neither attests nothing', async () => {
    const root = mkdtempSync(join(tmpdir(), 'so-static-html-'));
    dirs.push(root);
    expect(themeAttestations('harbor', root).declared).toEqual({});
    expect(await themeAttestations('harbor', root).reviewed()).toEqual({});
    mkdirSync(join(root, 'themes', 'harbor'), { recursive: true });
    writeFileSync(join(root, declarationFile('harbor')), JSON.stringify(declared));
    writeFileSync(join(root, baselineFile('harbor')), JSON.stringify(record));
    const harbor = themeAttestations('harbor', root);
    expect(harbor).toMatchObject({ declared, baseline: 'themes/harbor/static-html.json' });
    expect(await harbor.reviewed()).toEqual(record);
    expect(await stopsSigning(manifest, harbor)).toBeNull();
    writeFileSync(join(root, declarationFile('harbor')), JSON.stringify({ 'hero.split': 'plain' }));
    expect(() => themeAttestations('harbor', root)).toThrow(/hero\.split is declared as "plain"/);
    writeFileSync(join(root, baselineFile('harbor')), JSON.stringify({ 'hero.split': { check: 'static', shipped: 'x', unmarked: OTHER } }));
    await expect(themeAttestations('missing', root).reviewed()).resolves.toEqual({});
    writeFileSync(join(root, declarationFile('harbor')), '{');
    expect(() => themeAttestations('harbor', root)).toThrow(/static-html-checks\.json is not JSON/);
    writeFileSync(join(root, declarationFile('harbor')), '{}');
    await expect(themeAttestations('harbor', root).reviewed()).rejects.toThrow(/hero\.split is not a check with its shipped and unmarked SHA-256 digests/);
    // A baseline that links elsewhere (a build's own output) is never read as the reviewed one.
    writeFileSync(join(root, 'candidates.json'), JSON.stringify(record));
    rmSync(join(root, baselineFile('harbor')));
    symlinkSync(join(root, 'candidates.json'), join(root, baselineFile('harbor')));
    await expect(themeAttestations('harbor', root).reviewed()).rejects.toThrow('themes/harbor/static-html.json must be a plain file.');
    rmSync(join(root, 'candidates.json'));
    await expect(themeAttestations('harbor', root).reviewed()).rejects.toThrow('themes/harbor/static-html.json must be a plain file.');
  });

  it('is worked out afresh from the checkout for the smoke theme, Foundation’s as the Builder declares them', async () => {
    const smoke = smokeAttestations(theme, process.cwd());
    expect(smoke.declared).toBe(STATIC_HTML_CHECKS.foundation);
    const rows = await smoke.reviewed();
    expect(Object.keys(rows)).toEqual(Object.keys(smoke.declared));
    expect(rows['shell.header'].check).toBe('header');
    expect(rows['logos.strip'].check).toBe('ticker');
    expect(smoke.baseline).toBeUndefined();
    const built = { id: pack.id, components: pack.components, staticHtml: await attest(pack, smoke.declared) };
    expect(await stopsSigning(built, smoke)).toBeNull();
    // A staged release whose code changed after it was built, re-recorded to match itself, is not the checkout's.
    const edited = pack.components.map((c) => (c.componentId === 'hero.split' ? { ...c, source: `${c.source}\n<!-- edited -->\n` } : c));
    const restaged = { id: pack.id, components: edited, staticHtml: await attest({ id: pack.id, components: edited }, smoke.declared) };
    expect(await stopsSigning(restaged, smoke)).toMatch(/hero\.split changed its shipped, unmarked since it was reviewed\..*build it again/s);
  });
});
