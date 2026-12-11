/**
 * The developer tool kit: a site for a command line tool, shown with Branchkit, an invented tool for keeping git
 * branches tidy. It leads with the install command, shows real, selectable code, and keeps guides and releases as
 * collections a developer can add to. Every command and package name is fictional: the install commands are examples
 * to replace, and nothing here installs software.
 *
 * Route plan: Home `/`, Features `/features/`, Getting started `/getting-started/`, Documentation `/docs/` (a page
 * listing the Guides collection, whose entries are pages at `/guide/<slug>/`), Changelog `/changelog/` (a page listing
 * the Releases collection, whose entries are pages at `/release/<slug>/`), Community `/community/` and Contact
 * `/contact/`.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { inSection } from './shared';
import { tok } from '@catalogue/dsl';
import { paragraphs } from '../rich';

const GUIDES = '@collection:guides';
const RELEASES = '@collection:releases';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} is a command line tool that shows which git branches are ahead, behind or safe to delete, and tidies the rest.';
const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

const COMMANDS = [
  { label: 'npm', command: 'npm install -g branchkit-example' },
  { label: 'pnpm', command: 'pnpm add -g branchkit-example' },
  { label: 'curl', command: 'curl -fsSL https://example.com/branchkit/install.sh | sh' }
];

/** One step of Getting started: its number in mono, a heading, one sentence, then the commands. Each step is the same
 * unit, so the page reads as one sequence. Each command the visitor chooses between, or runs in turn, is a block of its
 * own with its own Copy. */
function gettingStartedStep(b: ContentBuilder, n: number, title: string, text: string, ...code: string[]): string {
  return b.el(`step-${n}`, 'li', { name: `Step ${n}`, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
    b.text(`step-${n}-label`, 'p', `Step ${n} of 3`, { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`step-${n}-heading`, 'h2', title, { name: 'Heading', styles: { textStyle: tok('text.h2') } }),
    b.text(`step-${n}-text`, 'p', text, { name: 'Text', styles: { textStyle: tok('text.body'), color: tok('color.muted'), marginBlockEnd: tok('space.xs') } }),
    ...code
  ]);
}

export const DEVELOPER_TOOL_KIT: SiteKit = siteKit(
  {
    id: 'developer-tool',
    name: 'Developer tool',
    description: 'A command line or library site: an install command hero, a terminal in a frame, selectable code, documentation, a changelog and a community page.',
    siteTypes: ['product', 'other'],
    tags: ['developer', 'cli', 'open source', 'documentation', 'changelog', 'api', 'tool', 'product'],
    siteDescription: DESCRIPTION,
    variation: 'neutral',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.install', {
          eyebrow: 'A command line tool for git',
          heading: 'Know which branches are safe to delete',
          lead: '{siteName} lists every branch with how far it is ahead or behind and whether its checks pass, then tidies the merged ones.',
          commands: COMMANDS,
          copyLabel: 'Copy',
          copiedLabel: 'Copied',
          note: 'Latest release v0.3.0. Works on macOS, Linux and Windows and needs git 2.30 or newer. These are example commands: replace them with your own.',
          primaryLabel: 'Get started',
          primaryLink: pageLink('getting-started'),
          secondaryLabel: 'Read the docs',
          secondaryLink: pageLink('docs'),
          image: sampleImage('branchkit-terminal'),
          frameTitle: 'branchkit status',
          caption: ''
        }),
        b.place('features.grid', {
          eyebrow: 'What it does',
          heading: 'Four commands, no configuration',
          lead: 'It reads your repository and tells you what it finds.',
          items: [
            { icon: 'list', image: { assetId: null, alt: '' }, title: 'status', description: 'Every branch with its distance from the main branch and whether its checks pass.', linkLabel: '', link: NO_LINK },
            { icon: 'route', image: { assetId: null, alt: '' }, title: 'graph', description: 'A branch graph in your terminal, with commits and where branches meet.', linkLabel: '', link: NO_LINK },
            { icon: 'check', image: { assetId: null, alt: '' }, title: 'tidy', description: 'Deletes branches that are merged. A dry run shows what it would remove first.', linkLabel: '', link: NO_LINK },
            { icon: 'settings', image: { assetId: null, alt: '' }, title: 'config', description: 'Protect branch names and set the main branch, in one small file.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted', layout: 'four-columns' } }),
        b.place('demo.example', {
          eyebrow: 'A worked example',
          heading: 'Preview a tidy before you run it',
          lead: 'The dry run lists what would be removed and changes nothing. The text is an example written by hand.',
          exampleLabel: 'Static example',
          provenance: 'Written by hand to show the format of the output. Not a live run.',
          inputLabel: 'Command',
          input: 'branchkit tidy --dry-run',
          outputLabel: 'Output',
          output: paragraphs('would delete merged branch fix/typo-readme', 'would delete merged branch chore/deps-jan', '2 branches can be tidied'),
          moreLabel: 'Browse the guides',
          moreLink: pageLink('docs'),
          note: ''
        }, { variant: { format: 'code' } }),
        b.place('content.steps', {
          eyebrow: 'Getting started',
          heading: 'Three commands from install to tidy',
          lead: 'No configuration file is needed to start.',
          steps: [
            { icon: 'download', title: 'Install', description: 'Install it with your package manager. It is one file with no dependencies.' },
            { icon: 'list', title: 'Run status', description: 'Run branchkit status in any repository to see every branch at a glance.' },
            { icon: 'circle-check', title: 'Tidy', description: 'Run branchkit tidy --dry-run, check the list, then run it without the flag.' }
          ],
          actionLabel: 'Getting started',
          actionLink: pageLink('getting-started')
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Install it and run status', lead: 'It reads your repository and changes nothing until you tidy.', primaryLabel: 'Get started', primaryLink: pageLink('getting-started'), secondaryLabel: 'Changelog', secondaryLink: pageLink('changelog') }, dark)
      ]),
      kitPage({ key: 'features', title: 'Features', route: '/features/', description: 'What {siteName} does: status, graph, tidy and config.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Features', heading: 'What it does, command by command', lead: 'Each command does one thing and prints plain text you can pipe.' }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { eyebrow: 'branchkit status', title: 'Every branch at a glance', text: 'A table of branches with how many commits each is ahead and behind, and whether its checks pass.', image: sampleImage('branchkit-terminal'), linkLabel: '', link: NO_LINK },
            { eyebrow: 'branchkit graph', title: 'See how branches meet', text: 'A graph of commits and branch names, drawn in the terminal and readable in a log file.', image: sampleImage('branchkit-graph'), linkLabel: '', link: NO_LINK }
          ]
        }),
        inSection(b, [b.place('code.block', {
          title: '.branchkit.toml',
          language: 'toml',
          code: ['main = "main"', 'protect = ["main", "release/*"]', '', '[tidy]', 'merged_only = true'].join('\n'),
          showCopy: true,
          copyLabel: 'Copy',
          copiedLabel: 'Copied',
          wrap: false,
          caption: 'The whole configuration file. Branches named in protect are never deleted.'
        })], 'default'),
        b.place('cta.banner', { eyebrow: '', heading: 'Try it on a repository', lead: '', primaryLabel: 'Get started', primaryLink: pageLink('getting-started'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'getting-started', title: 'Getting started', route: '/getting-started/', description: 'Install {siteName} and run your first command.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Getting started', heading: 'From install to your first tidy', lead: 'Three steps. You need git and a repository.' }),
        // The steps in the main column and what you need beside them, pinned while the steps scroll past.
        b.place('layout.split', {}, { variant: { sticky: 'pin-secondary' }, slots: {
          primary: [
            b.el('steps', 'ol', { name: 'Steps', styles: { base: { layout: 'stack', gap: tok('space.3xl') } } }, [
              gettingStartedStep(b, 1, 'Install it', 'You need git 2.30 or newer, on macOS, Linux or Windows. Install with npm, pnpm or the install script: run one of them. These are example commands: replace them with your own.', ...COMMANDS.map((c) => b.place('code.block', { title: c.label, language: '', code: c.command, showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: true, caption: '' }))),
              gettingStartedStep(b, 2, 'See your branches', 'Run status in any repository. It lists every branch with how far it is ahead of and behind main, and its checks. A branch 0 ahead is merged.', b.place('code.block', { title: 'Terminal', language: 'bash', code: ['cd my-repository', 'branchkit status'].join('\n'), showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' })),
              gettingStartedStep(b, 3, 'Tidy up', 'Preview what would be deleted with a dry run and read the list. Then tidy for real. Protected branches are never touched.', b.place('code.block', { title: 'Preview', language: 'bash', code: 'branchkit tidy --dry-run', showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' }), b.place('code.block', { title: 'Then tidy', language: 'bash', code: 'branchkit tidy', showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' }))
            ])
          ],
          secondary: [
            b.place('block.facts', { heading: 'Requirements', items: [
              { label: 'git', value: '2.30 or newer', link: NO_LINK },
              { label: 'Systems', value: 'macOS, Linux and Windows', link: NO_LINK },
              { label: 'Installed size', value: 'One file, no dependencies', link: NO_LINK }
            ] }, { variant: { layout: 'stacked' } })
          ]
        } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Next: the guides', lead: 'Protect branches, run it in CI and read the output.', primaryLabel: 'Documentation', primaryLink: pageLink('docs'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'docs', title: 'Documentation', route: '/docs/', description: 'Guides for {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Documentation', heading: 'Guides', lead: 'Short pages, each about one thing.' }),
        inSection(b, [b.place('code.block', { title: 'Terminal', language: 'bash', code: 'branchkit --help', showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: 'Every command lists its own options.' })], 'default'),
        b.place('blog.posts', { collection: GUIDES, heading: 'Guides', eyebrow: '', count: 12, showDate: false, showAuthor: false, readMoreLabel: 'Read the guide' }, { variant: { tone: 'muted', layout: 'text' } })
      ]),
      kitPage({ key: 'changelog', title: 'Changelog', route: '/changelog/', description: 'Release notes for {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Changelog', heading: 'What changed, and when', lead: 'Every release, newest first.' }),
        b.place('blog.featured', { collection: RELEASES, heading: 'Latest release' }),
        b.place('blog.posts', { collection: RELEASES, heading: 'All releases', count: 20, showAuthor: false, readMoreLabel: 'Read the notes' }, { variant: { layout: 'text' } })
      ]),
      kitPage({ key: 'community', title: 'Community', route: '/community/', description: 'Where to ask questions and contribute to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Community', heading: 'Ask, report, contribute', lead: 'Where to go depends on what you need.' }),
        b.place('content.pages', {
          eyebrow: '',
          heading: '',
          items: [
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/discussions' }, title: 'Ask a question', description: 'Discussions are for how-to questions and ideas. Replace this link with your own forum or chat.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/issues' }, title: 'Report a bug', description: 'Say what you ran, what you expected and what happened. Replace this link with your issue tracker.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/contributing' }, title: 'Contribute', description: 'How to set up the project, run its tests and send a change. Replace this link with your own guide.', image: { assetId: null, alt: '' }, group: '' }
          ]
        }),
        inSection(b, [b.place('block.callout', { icon: 'users', heading: 'Be kind', text: 'Add your code of conduct here and link to it from every place people talk.', actionLabel: '', actionLink: NO_LINK }, muted)], 'default')
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact the makers of {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Contact', heading: 'Write to the maintainers', lead: 'For anything that does not belong in public.' }),
        b.place('contact.details', { eyebrow: '', heading: 'Ways to reach us', items: [
          { icon: 'mail', label: 'Maintainers', value: 'maintainers@branchkit.example', link: { type: 'email', target: 'maintainers@branchkit.example' } },
          { icon: 'shield-check', label: 'Security reports', value: 'security@branchkit.example', link: { type: 'email', target: 'security@branchkit.example' } }
        ], actionLabel: '', actionLink: NO_LINK }),
        b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
      ])
    ],
    collections: [
      {
        key: 'guides',
        settings: { name: 'Guides', singularName: 'Guide', route: '/guide/', kind: 'editorial', pages: { detail: true, archive: false }, fields: { requires: { type: 'string', label: 'Needs', default: '' } }, taxonomies: { categories: { label: 'Topics', terms: { basics: { label: 'Basics' }, automation: { label: 'Automation' } } } } },
        entryLayout: 'detail',
        entries: [
          { title: 'Protect branches from tidy', terms: { categories: ['basics'] }, publishedAt: '2026-02-02', draft: false, excerpt: 'Name the branches that must never be deleted, with patterns.', values: { requires: 'Version 0.2.0 or newer' }, body: ['Some branches should outlive every tidy: main, release branches, long-running work.', '## Name them', 'List them under `protect` in `.branchkit.toml`. Patterns with `*` match any ending.', '```toml\nprotect = ["main", "release/*"]\n```', '## Check it', 'Run `branchkit tidy --dry-run`. A protected branch is never listed.'].join('\n\n') },
          { title: 'Read the status table', terms: { categories: ['basics'] }, publishedAt: '2026-02-03', draft: false, excerpt: 'What ahead, behind and checks mean, and what to do with each.', values: { requires: 'Any version' }, body: ['`branchkit status` prints one row per branch.', '```text\nbranch            ahead  behind  checks\nfix/login-typo        0       4  passing\nfeat/branch-graph     6       1  failing\n```', '## Ahead and behind', 'Ahead is how many commits the branch has that the main branch does not. Behind is the reverse.', 'A branch that is 0 ahead has nothing the main branch lacks: `fix/login-typo` above is merged, and `tidy` will offer to delete it.', '## Checks', 'Passing, pending or failing, as reported for the branch’s latest commit.', 'A branch that is ahead with failing checks, like `feat/branch-graph`, needs work before it is merged. Tidy leaves it alone.'].join('\n\n') },
          { title: 'Run it in continuous integration', terms: { categories: ['automation'] }, publishedAt: '2026-02-04', draft: false, excerpt: 'Fail a build when branches pile up, using the exit code.', values: { requires: 'Version 0.3.0 or newer' }, body: ['In a pipeline, use the exit code rather than the table.', '## The command', '```bash\nbranchkit status --stale 30 --exit-code\n```', '## What it does', 'Exits with a non-zero code when a branch has been untouched for more than 30 days. These flags are examples: use the options your own tool has.'].join('\n\n') }
        ]
      },
      {
        key: 'releases',
        settings: {
          name: 'Releases',
          singularName: 'Release',
          route: '/release/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: { version: { type: 'string', label: 'Version', default: '' }, kind: { type: 'string', label: 'Kind of change', default: '' } },
          taxonomies: {}
        },
        entryLayout: 'release',
        entries: [
          { title: 'v0.3.0: A branch graph and a dry run for tidy', publishedAt: '2026-03-10', draft: false, excerpt: 'A new graph command, and tidy can now preview what it would delete.', values: { version: 'v0.3.0', kind: 'Features' }, body: ['## Added', '- `branchkit graph` draws commits and branches in the terminal.', '- `branchkit tidy --dry-run` lists what would be deleted and changes nothing.', '## Fixed', '- Branch names with a slash are matched correctly by `protect` patterns.'].join('\n') },
          { title: 'v0.2.0: Protected branches', publishedAt: '2026-02-17', draft: false, excerpt: 'Name branches that tidy must never delete.', values: { version: 'v0.2.0', kind: 'Features' }, body: ['## Added', '- `protect` in `.branchkit.toml` names branches, with patterns, that are never deleted.', '## Changed', '- `status` sorts branches by the date of their last commit.'].join('\n') },
          { title: 'v0.1.0: First release', publishedAt: '2026-02-01', draft: false, excerpt: 'The status and tidy commands.', values: { version: 'v0.1.0', kind: 'First release' }, body: ['## What is in it', '- `branchkit status` lists branches with how far each is ahead and behind.', '- `branchkit tidy` deletes branches that are merged.'].join('\n') }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Features', link: pageLink('features'), sub: false },
          { label: 'Getting started', link: pageLink('getting-started'), sub: false },
          { label: 'Docs', link: pageLink('docs'), sub: false },
          { label: 'Changelog', link: pageLink('changelog'), sub: false },
          { label: 'Community', link: pageLink('community'), sub: false }
        ],
        ctaLabel: 'Get started',
        ctaLink: pageLink('getting-started')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Keep your git branches tidy.',
        linksHeading: 'Learn',
        links2Heading: 'Project',
        links: [
          { label: 'Getting started', link: pageLink('getting-started'), column: '1' },
          { label: 'Documentation', link: pageLink('docs'), column: '1' },
          { label: 'Features', link: pageLink('features'), column: '1' },
          { label: 'Changelog', link: pageLink('changelog'), column: '2' },
          { label: 'Community', link: pageLink('community'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [{ label: 'maintainers@branchkit.example', link: { type: 'email', target: 'maintainers@branchkit.example' } }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
