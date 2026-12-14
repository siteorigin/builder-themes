/**
 * Foundation's kits letter the site's contact details into their Contact pages (#248): Business by the green door,
 * Studio under its visit form, Journal beside its corrections. Each is a Contact details placement, so what it shows
 * follows Site details as the shared footer does, through later changes too, and a value the owner gives it of its
 * own stays put. Journal's corrections address is its own and never follows.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InstanceNode, LinkValue, ListItem, ProjectState } from '@shared/types';
import type { EditOperation } from '@shared/ops';
import { listThemes, registerPacks } from '@catalogue/index';
import { createStarterState } from '@catalogue/starters';
import { applyOperations } from '@pipeline/apply';
import { holdsSampleContact } from '@shared/sample-contact';
import { FOUNDATION_PACK } from '@themes/foundation';
import { loadedRelease } from './helpers/release';

// Releases encode their sample pictures with sharp; the stand-in makes the same files without the native library.
vi.mock('sharp', () => import('./helpers/sharp-stand-in'));

const previous = listThemes();
const root = mkdtempSync(join(tmpdir(), 'so-kit-contact-'));
beforeAll(async () => {
  registerPacks([await loadedRelease(FOUNDATION_PACK, root)]);
}, 120_000);
afterAll(() => {
  registerPacks(previous);
  rmSync(root, { recursive: true, force: true });
});

const apply = (s: ProjectState, ...ops: EditOperation[]) => applyOperations(s, ops).state;
const identity = (patch: Record<string, unknown>): EditOperation => ({ type: 'site.update', identity: patch }) as EditOperation;
const contactPage = (s: ProjectState) => Object.values(s.pages).find((p) => p.route === '/contact/')!;
/** The Contact details placements on the Contact page, in the page's order. */
const lettered = (s: ProjectState) =>
  Object.values(contactPage(s).nodes).filter(
    (n): n is InstanceNode => n.kind === 'instance' && s.components[n.definitionId]?.componentId === 'contact.details'
  );
const shown = (node: InstanceNode) => (node.props.items as ListItem[]).map((i) => [i.value, i.link as LinkValue]);
const footerRows = (s: ProjectState) =>
  ((s.site.shell.footer.nodes[s.site.shell.footer.rootIds[0]] as InstanceNode).props.contact as ListItem[]).map((i) => [i.label, i.link]);

const NORTH_PIER = { email: 'workshop@northpier.example', telephone: '+49 30/1234567', address: '2 North Pier Road, Breakwater' };
const EMAIL = ['workshop@northpier.example', { type: 'email', target: 'workshop@northpier.example' }];
const PHONE = ['+49 30/1234567', { type: 'tel', target: '+49301234567' }];
const ADDRESS = ['2 North Pier Road, Breakwater', { type: 'none', target: '' }];

describe('the contact details Foundation’s kits letter into their Contact pages', () => {
  it('follows Site details by the green door in Business, opening hours too, and every later change', () => {
    let s = createStarterState('business', 'North Pier', false, 'foundation');
    expect(holdsSampleContact(JSON.stringify(contactPage(s).nodes))).toBe(true);
    s = apply(s, identity({ ...NORTH_PIER, kind: 'LocalBusiness', openingHours: ['Mo-Th 10:00-14:00'] }));
    const [door] = lettered(s);
    expect(door.variants).toMatchObject({ layout: 'lettering', tone: 'inverse' });
    expect(shown(door)).toEqual([PHONE, EMAIL, ADDRESS, ['Monday to Thursday, 10am – 2pm', { type: 'none', target: '' }]]);
    // Nothing on the page sends a visitor to the samples any more, nor gives the old hours.
    expect(holdsSampleContact(JSON.stringify(contactPage(s).nodes))).toBe(false);
    expect(JSON.stringify(contactPage(s).nodes)).not.toContain('9am to 5pm');
    // The phone and email are lettered large and the address set apart, each by its own row as the project numbers it.
    const styled = (node: InstanceNode) => {
      const ids = (node.props.items as ListItem[]).map((i) => i.id);
      return { value: Object.keys(node.itemOverrides?.value?.items ?? {}), method: Object.keys(node.itemOverrides?.method?.items ?? {}), ids };
    };
    const before = styled(door);
    expect(before.value).toEqual([before.ids[0], before.ids[1]]);
    expect(before.method).toEqual([before.ids[2]]);

    s = apply(s, identity({ email: 'hello@northpier.example', telephone: '+49 30 7654321', openingHours: ['Tu-Sa 09:00-17:00'] }));
    expect(shown(lettered(s)[0])).toEqual([
      ['+49 30 7654321', { type: 'tel', target: '+49307654321' }],
      ['hello@northpier.example', { type: 'email', target: 'hello@northpier.example' }],
      ADDRESS,
      ['Tuesday to Saturday, 9am – 5pm', { type: 'none', target: '' }]
    ]);
    expect(styled(lettered(s)[0])).toEqual(before);
  });

  it('takes a long week of opening hours on Business in the same save as an email change', () => {
    const week = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].flatMap((d) => [`${d} 08:30-11:45`, `${d} 13:15-17:45`]);
    let s = createStarterState('business', 'North Pier', false, 'foundation');
    s = apply(s, identity({ ...NORTH_PIER, kind: 'LocalBusiness', openingHours: week }));
    const [, email, , hours] = shown(lettered(s)[0]) as [unknown, unknown, unknown, [string, unknown]];
    expect(email).toEqual(EMAIL);
    expect(hours[0].length).toBeGreaterThan(300);
    expect(holdsSampleContact(JSON.stringify(contactPage(s).nodes))).toBe(false);
  });

  it('follows Site details under the visit form in Studio', () => {
    let s = createStarterState('studio', 'North Pier', false, 'foundation');
    s = apply(s, identity(NORTH_PIER));
    const [direct] = lettered(s);
    expect(direct.variants).toMatchObject({ layout: 'inline' });
    expect(shown(direct)).toEqual([PHONE, EMAIL]);
    expect(holdsSampleContact(JSON.stringify(contactPage(s).nodes))).toBe(false);
    s = apply(s, identity({ email: 'studio@northpier.example' }));
    expect(shown(lettered(s)[0])[1]).toEqual(['studio@northpier.example', { type: 'email', target: 'studio@northpier.example' }]);
  });

  it('follows Site details beside Journal’s corrections, and leaves the corrections address its own', () => {
    let s = createStarterState('journal', 'North Pier', false, 'foundation');
    const signup = () =>
      Object.values(contactPage(s).nodes).find(
        (n): n is InstanceNode => n.kind === 'instance' && s.components[n.definitionId]?.componentId === 'block.signup'
      )!.props;
    const form = signup();
    s = apply(s, identity(NORTH_PIER));
    const [write] = lettered(s);
    expect(write.variants).toMatchObject({ layout: 'inline' });
    expect(shown(write)).toEqual([EMAIL]);
    expect(holdsSampleContact(JSON.stringify(contactPage(s).nodes))).toBe(false);
    expect(footerRows(s)).toEqual([EMAIL, ['corrections@example.com', { type: 'email', target: 'corrections@example.com' }]]);
    expect(signup()).toEqual(form);

    // The site's email becoming the corrections address, then moving on, leaves the corrections row where it was.
    s = apply(s, identity({ email: 'corrections@example.com' }));
    s = apply(s, identity({ email: 'letters@northpier.example' }));
    expect(shown(lettered(s)[0])).toEqual([['letters@northpier.example', { type: 'email', target: 'letters@northpier.example' }]]);
    expect(footerRows(s)[1]).toEqual(['corrections@example.com', { type: 'email', target: 'corrections@example.com' }]);
    expect(signup()).toEqual(form);
  });

  it('keeps a detail the owner gave the block of its own, even once the site’s matches it and then moves on', () => {
    let s = apply(createStarterState('business', 'North Pier', false, 'foundation'), identity(NORTH_PIER));
    const door = lettered(s)[0];
    const email = (door.props.items as ListItem[])[1];
    const press = { value: 'press@northpier.example', link: { type: 'email', target: 'press@northpier.example' } };
    s = apply(s, {
      type: 'instance.setProp',
      owner: { kind: 'page', id: contactPage(s).id },
      nodeId: door.id,
      prop: 'items',
      itemId: email.id,
      value: press
    } as EditOperation);
    s = apply(s, identity({ email: 'press@northpier.example' }));
    s = apply(s, identity({ email: 'office@northpier.example' }));
    expect(shown(lettered(s)[0])[1]).toEqual([press.value, press.link]);
    expect(footerRows(s)[0]).toEqual(['office@northpier.example', { type: 'email', target: 'office@northpier.example' }]);
    // The details the owner left alone still follow.
    s = apply(s, identity({ telephone: '+49 30 7654321' }));
    expect(shown(lettered(s)[0])[0]).toEqual(['+49 30 7654321', { type: 'tel', target: '+49307654321' }]);
    expect(shown(lettered(s)[0])[1]).toEqual([press.value, press.link]);
  });
});
