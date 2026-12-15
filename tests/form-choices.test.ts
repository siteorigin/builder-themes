/**
 * A required single-choice question says so on its radio group (#243), not only on the radio buttons inside it: the
 * asterisk beside its legend is hidden from assistive technology, and the group otherwise reads as one that can be
 * skipped. Each theme's form components are server-rendered with a required and an optional question of each kind.
 * A group of checkboxes is a plain group, which takes no `aria-required`.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listThemes, registerPacks } from '@catalogue/index';
import { THEMES } from '@themes/index';
import { packOf } from '../shared/release';
import { componentProject, renderCases } from '../scripts/capture-project';

const root = process.cwd();
const FORMS = ['contact.form', 'block.signup'];
const QUESTIONS = [
  { type: 'choice', required: true },
  { type: 'choice', required: false },
  { type: 'checkboxes', required: true }
];
const fields = QUESTIONS.map((q, i) => ({
  ...q,
  id: `q${i}`,
  label: `Question ${i}`,
  name: `q${i}`,
  options: [
    { id: `q${i}a`, label: 'One', value: 'one' },
    { id: `q${i}b`, label: 'Two', value: 'two' }
  ]
}));
const previous = listThemes();
const packs = new Map(THEMES.map((t) => [t.id, packOf(t, root).pack]));

beforeAll(() => registerPacks([...packs.values()]));
afterAll(() => registerPacks(previous));

describe.each(THEMES.map((t) => t.id))('%s choice questions', (themeId) => {
  it('mark only a required radio group as required', async () => {
    const pack = packs.get(themeId)!;
    const forms = FORMS.filter((id) => pack.components.some((c) => c.componentId === id));
    let state: ReturnType<typeof componentProject>['state'] | undefined;
    const cases = forms.flatMap((id) => {
      const project = componentProject(root, pack, themeId, id, { state, only: ['default'] });
      state = project.state;
      for (const c of project.cases) {
        const page = state.pages[c.pageId];
        const node = page.nodes[page.rootIds[0]];
        // Connected to a form service: Solway draws no form until it is.
        if (node.kind === 'instance') Object.assign(node.props, { fields, endpoint: 'https://forms.example.com/send' });
      }
      return project.cases.map((c) => ({ ...c, name: id }));
    });
    if (!state) return;
    const rendered = await renderCases({ state, cases });
    try {
      for (const [i, c] of cases.entries()) {
        const groups = rendered.html(i).match(/<fieldset[^>]*>.*?<\/fieldset>/gs) ?? [];
        expect(
          groups.map((g) => {
            const open = g.slice(0, g.indexOf('>'));
            const inputs = g.match(/<input[^>]*>/g) ?? [];
            return {
              radiogroup: open.includes('role="radiogroup"'),
              required: open.includes('aria-required="true"'),
              inputs: [...new Set(inputs.map((input) => `${/type="(\w+)"/.exec(input)?.[1]}${/\srequired[\s=/>]/.test(input) ? ' required' : ''}`))]
            };
          }),
          `${themeId} ${c.name}`
        ).toEqual([
          { radiogroup: true, required: true, inputs: ['radio required'] },
          { radiogroup: true, required: false, inputs: ['radio'] },
          { radiogroup: false, required: false, inputs: ['checkbox'] }
        ]);
      }
    } finally {
      rendered.dispose();
    }
  });
});
