/**
 * The developer tool kit: a site for a command line tool, shown with Branchkit, an invented tool for keeping git
 * branches tidy. It leads with the install command beside what the tool prints, shows every command's output as
 * real, selectable text from one sample repository (`branchkit-samples.ts`), and keeps guides and releases as
 * collections a developer can add to. Every command and package name is fictional: the install commands are examples
 * to replace, and nothing here installs software.
 *
 * Route plan: Home `/`, Features `/features/`, Getting started `/getting-started/`, Documentation `/docs/` (a page
 * listing the Guides collection, whose entries are pages at `/guide/<slug>/`), Changelog `/changelog/` (a page listing
 * the Releases collection, whose entries are pages at `/release/<slug>/`), Community `/community/` and Contact
 * `/contact/`.
 *
 * The community links (discussions, issues, the contributing guide and the code of conduct) are placeholders on a
 * reserved example domain: point them at the project's own.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { contactForm, inSection } from './shared';
import { CONFIG, DRY_RUN, GRAPH, STATUS, TIDY, configText, dryRunText, graphText, keepColumns, session, staleText, statusText, tidyText } from './branchkit-samples';
import { tok } from '@catalogue/dsl';
import { paragraphs } from '../rich';

const GUIDES = '@collection:guides';
const RELEASES = '@collection:releases';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} is a command line tool that shows which git branches are ahead, behind or safe to delete, and deletes the merged ones you have not protected.';
const onStage = { variant: { tone: 'stage' } };
const muted = { variant: { tone: 'muted' } };
const stage = { variant: { tone: 'default' } };

const COMMANDS = [
  { label: 'npm', command: 'npm install -g branchkit-example' },
  { label: 'pnpm', command: 'pnpm add -g branchkit-example' },
  { label: 'Homebrew', command: 'brew install branchkit-example' }
];

/** The newest release, as Home names it: the first of the Releases collection below. */
const LATEST = { version: 'v0.3.0', date: '10 March 2026' };
const REQUIRES = { git: '2.30 or newer', systems: 'macOS, Linux and Windows' };

/** What `branchkit --help` says of each command. */
const HELP = [
  ['status', 'Every branch: ahead, behind, safe to delete or not'],
  ['graph', 'How the branches meet'],
  ['tidy', 'Deletes the merged ones. Try \u2060-\u2060-\u2060dry-run first'],
  ['config', 'The settings in effect, and where they came from']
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
    description: 'For a command line tool, library or open-source project: a near-black and mint site in a monospaced face that opens on a copyable install command and its output set large, then features with selectable output, a getting started guide, documentation, a changelog, a community page and contact.',
    siteTypes: ['product', 'community', 'other'],
    tags: ['developer tool', 'cli', 'open source', 'library', 'documentation', 'changelog', 'terminal', 'npm', 'git'],
    siteDescription: DESCRIPTION,
    variation: 'console',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: DESCRIPTION }, (b) => [
        b.place('hero.install', {
          eyebrow: 'A command line tool for git',
          heading: 'Know which branches are safe to delete',
          lead: 'See each branch’s distance from main and its state, then delete the merged ones safely.',
          commands: COMMANDS,
          copyLabel: 'Copy',
          copiedLabel: 'Copied',
          note: `Sample commands. Needs git ${REQUIRES.git} on ${REQUIRES.systems}.`,
          primaryLabel: 'Get started',
          primaryLink: pageLink('getting-started'),
          secondaryLabel: 'Read the docs',
          secondaryLink: pageLink('docs'),
          output: statusText().join('\n'),
          image: { assetId: null, alt: '' },
          frameTitle: 'Sample output · ~/my-app',
          caption: ''
        }, { variant: { layout: 'stage' } }),
        b.place('demo.example', {
          eyebrow: 'How a tidy goes',
          heading: 'Preview what goes before anything does',
          lead: 'Status marks two branches safe to tidy: merged, and not protected. A dry run names them, and the protected branch it keeps, and changes nothing.',
          exampleLabel: 'Static example',
          provenance: 'Written by hand to show the format of the output. Not a live run.',
          inputLabel: 'Command',
          input: DRY_RUN.command,
          outputLabel: 'Output',
          output: paragraphs(...keepColumns(dryRunText())),
          moreLabel: '',
          moreLink: NO_LINK,
          note: `Then run ${TIDY.command} to delete them.`
        }, { variant: { format: 'code' } }),
        b.place('features.grid', {
          eyebrow: 'What it does',
          heading: 'Four commands, one settings file',
          lead: 'Read the output, pipe it or check it in a script.',
          items: [
            { icon: 'list', image: { assetId: null, alt: '' }, title: 'status', description: 'Each branch other than main, with its distance from it and whether it is open, merged or protected.', linkLabel: '', link: NO_LINK },
            { icon: 'route', image: { assetId: null, alt: '' }, title: 'graph', description: 'Commits and where branches meet, drawn in characters.', linkLabel: '', link: NO_LINK },
            { icon: 'check', image: { assetId: null, alt: '' }, title: 'tidy', description: 'Deletes merged branches you have not protected. A dry run shows what it would remove first.', linkLabel: '', link: NO_LINK },
            { icon: 'settings', image: { assetId: null, alt: '' }, title: 'config', description: 'Shows the settings in .branchkit.toml: the main branch and the branches never to delete.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted', layout: 'four-columns' } }),
        inSection(b, [b.place('block.facts', { heading: 'What it runs on', items: [
          { label: 'git', value: REQUIRES.git, link: NO_LINK },
          { label: 'Systems', value: REQUIRES.systems, link: NO_LINK },
          { label: 'Installs with', value: 'npm, pnpm or Homebrew', link: NO_LINK },
          { label: 'Latest release', value: `${LATEST.version}, ${LATEST.date}`, link: pageLink('changelog') }
        ] }, { variant: { layout: 'grid' } })], 'default', 'default', { join: true }),
        b.place('content.pages', {
          eyebrow: '',
          heading: 'Read on',
          lead: '',
          items: [
            { pageLink: pageLink('getting-started'), title: 'Getting started', description: 'Install it, run status, then preview a tidy before you run one.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: pageLink('docs'), title: 'Documentation', description: 'Short guides: protect branches, read the status table, run it in CI.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: pageLink('changelog'), title: 'Changelog', description: 'Every release, newest first, with what was added and fixed.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: pageLink('community'), title: 'Community', description: 'Ask a question, report a bug or send a change.', image: { assetId: null, alt: '' }, group: '' }
          ]
        }, { variant: { layout: 'rows', tone: 'muted' } })
      ]),
      kitPage({ key: 'features', title: 'Features', route: '/features/', description: 'What {siteName} does: status, graph, tidy and config.' }, (b) => [
        b.place('features.alternating', {
          eyebrow: 'Features',
          heading: 'Four commands',
          headingLevel: 'h1',
          lead: 'Read the output, pipe it or check it in a script. The output here is a sample.',
          items: [
            { eyebrow: STATUS.command, title: 'Each branch at a glance', text: 'A verdict, then one row for each branch other than main: commits main lacks (ahead), commits it lacks (behind) and its state. 0 ahead means merged.', code: session(STATUS.command, statusText(false)), image: { assetId: null, alt: '' }, side: 'end', linkLabel: 'Read the guides', link: pageLink('docs') },
            { eyebrow: GRAPH.command, title: 'See how branches meet', text: 'Commits and branch names, readable in a terminal or a log file. A long run of commits folds into one line.', code: session(GRAPH.command, graphText()), image: { assetId: null, alt: '' }, side: 'start', linkLabel: '', link: NO_LINK },
            { eyebrow: TIDY.command, title: 'Delete what is merged, nothing else', text: 'A dry run names each branch tidy would delete, and each protected branch it keeps. Run it again without the flag to delete them. A branch with commits main lacks is never touched.', code: [session(DRY_RUN.command, dryRunText()), session(TIDY.command, tidyText())].join('\n\n'), image: { assetId: null, alt: '' }, side: 'end', linkLabel: '', link: NO_LINK },
            { eyebrow: 'branchkit config', title: 'One settings file', text: 'Name your main branch and the branches tidy must never delete in .branchkit.toml. Config prints the settings in effect and where they came from.', code: [`# .branchkit.toml\n${CONFIG}`, session('branchkit config', configText())].join('\n\n'), image: { assetId: null, alt: '' }, side: 'start', linkLabel: 'Read the guides', link: pageLink('docs') }
          ]
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Try it on a repository', lead: 'Install it and run status. Nothing changes until you tidy.', primaryLabel: 'Get started', primaryLink: pageLink('getting-started'), secondaryLabel: '' }, { ...stage, overrides: { root: { base: { paddingBlockStart: tok('space.2xs') } } } })
      ]),
      kitPage({ key: 'getting-started', title: 'Getting started', route: '/getting-started/', description: 'Install {siteName} and run your first command.' }, (b) => [
        // What you need stays in view at the start while the steps go by beside it.
        b.place('layout.split', {}, {
          variant: { sticky: 'pin-primary' },
          overrides: { container: { base: { 'var:primaryShare': 5 } } },
          slots: {
            primary: [
              b.text('start-eyebrow', 'p', 'Getting started', { name: 'Eyebrow', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
              b.text('start-title', 'h1', 'From install to your first tidy', { name: 'Title', styles: { textStyle: tok('text.h1') } }),
              b.text('start-lead', 'p', 'Three steps. You need git and a repository. The commands and output on this page are examples.', { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), marginBlockEnd: tok('space.lg') } }),
              b.place('block.facts', { heading: 'Requirements', headingLevel: 'h2', items: [
                { label: 'git', value: REQUIRES.git, link: NO_LINK },
                { label: 'Systems', value: REQUIRES.systems, link: NO_LINK },
                { label: 'Installed size', value: 'One file, no dependencies', link: NO_LINK }
              ] }, { variant: { layout: 'stacked' } })
            ],
            secondary: [
                b.el('steps', 'ol', { name: 'Steps', styles: { base: { layout: 'stack', gap: tok('space.3xl') } } }, [
                  gettingStartedStep(b, 1, 'Install it', 'Pick your package manager. Each installs the same command, branchkit.', ...COMMANDS.map((c) => b.place('code.block', { title: c.label, language: '', code: c.command, showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: true, caption: '' }))),
                  gettingStartedStep(b, 2, 'See your branches', 'Run status in any repository. Each row is a branch, with how far it is ahead of and behind main, and its state. A branch 0 ahead is merged.',
                    b.place('code.block', { title: 'Terminal', language: 'bash', code: ['cd my-app', STATUS.command].join('\n'), output: statusText(false).join('\n'), showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: 'A sample. fix/login-typo and chore/bump-deps are merged; release/2.4 is merged but protected.' })),
                  gettingStartedStep(b, 3, 'Preview, then tidy', 'A dry run names what tidy would delete and changes nothing. Read it, then tidy for real. Protected branches are never touched.',
                    b.place('code.block', { title: 'Preview', language: 'bash', code: DRY_RUN.command, output: dryRunText().join('\n'), showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' }),
                    b.place('code.block', { title: 'Then tidy', language: 'bash', code: TIDY.command, output: tidyText().join('\n'), showCopy: true, copyLabel: 'Copy', copiedLabel: 'Copied', wrap: false, caption: '' }))
                ])
            ]
          }
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Next: the guides', lead: 'Protect branches, read the status table and run it in CI.', primaryLabel: 'Documentation', primaryLink: pageLink('docs'), secondaryLabel: '' }, stage)
      ]),
      kitPage({ key: 'docs', title: 'Documentation', route: '/docs/', description: 'Guides for {siteName}.' }, (b) => [
        // The tool's own help, large on the stage: what a developer types first is the page's title and its index.
        b.el('help', 'section', { name: 'Help', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), background: tok('color.stage'), color: tok('color.on-stage') } } }, [
          b.el('help-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: tok('space.lg'), maxWidth: tok('container.content'), marginInline: 'auto', containerType: 'inline-size' } } }, [
            b.text('help-prompt', 'p', '$ branchkit', { name: 'Prompt', styles: { textStyle: tok('text.h2'), fontFamily: tok('font.mono') } }),
            b.text('help-title', 'h1', '\u2060-\u2060-\u2060help', { name: 'Title', styles: { textStyle: tok('text.display'), fontFamily: tok('font.mono'), customCss: 'font-size: 29cqi; line-height: 0.86; margin-inline-start: -0.07em; white-space: nowrap' } }),
            b.el('help-commands', 'dl', { name: 'Commands', styles: { base: { layout: 'stack', gap: tok('space.sm'), marginBlockStart: tok('space.md') } } }, HELP.map(([name, text]) =>
              b.el(`help-${name}`, 'div', { name, styles: { base: { layout: 'grid', gridTemplate: '10rem minmax(0, 1fr)', columnGap: tok('space.lg'), align: 'baseline' }, phone: { gridTemplate: '6.5rem minmax(0, 1fr)', columnGap: tok('space.sm') } } }, [
                b.text(`help-${name}-name`, 'dt', name, { name: 'Command', styles: { base: { textStyle: tok('text.h2'), fontFamily: tok('font.mono') }, phone: { textStyle: tok('text.lead'), fontFamily: tok('font.mono'), customCss: 'font-weight: 700' } } }),
                b.text(`help-${name}-text`, 'dd', text, { name: 'What it does', styles: { base: { textStyle: tok('text.lead') }, phone: { textStyle: tok('text.body') } } })
              ])
            ))
          ])
        ]),
        b.place('blog.posts', { collection: GUIDES, heading: 'Guides', eyebrow: '', emptyText: 'The guides are still being written. The commands above are enough to start with.', count: 12, showDate: false, showAuthor: false, showCategories: false, readMoreLabel: 'Read the guide' }, { variant: { layout: 'text' } })
      ]),
      kitPage({ key: 'changelog', title: 'Changelog', route: '/changelog/', description: 'Release notes for {siteName}.' }, (b) => [
        b.place('blog.featured', { collection: RELEASES, eyebrow: '', heading: 'Changelog', headingLevel: 'h1', lead: 'The latest release. Earlier ones follow, newest first.', emptyText: 'Nothing is released yet. The notes for each version will appear here, newest first.' }, onStage),
        b.place('blog.posts', { collection: RELEASES, heading: 'Earlier releases', count: 20, skipNewest: true, showAuthor: false, readMoreLabel: 'Read the notes' }, { variant: { layout: 'text' } })
      ]),
      kitPage({ key: 'community', title: 'Community', route: '/community/', description: 'Where to ask questions and contribute to {siteName}.' }, (b) => [
        b.place('content.pages', {
          eyebrow: 'Community',
          heading: 'Ask, report, contribute',
          headingLevel: 'h1',
          lead: 'Where to go depends on what you need.',
          items: [
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/discussions' }, title: 'Ask a question', description: 'How-to questions and ideas go in Discussions, answered in public so the next person finds them too.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/issues' }, title: 'Report a bug', description: 'Say what you ran, what you expected and what happened, with the output of branchkit -\u2060-\u2060version and git -\u2060-\u2060version.', image: { assetId: null, alt: '' }, group: '' },
            { pageLink: { type: 'url', target: 'https://example.com/branchkit/contributing' }, title: 'Contribute', description: 'How to set up the project, run its tests and send a change. Send a fix without asking; ask about a new command.', image: { assetId: null, alt: '' }, group: '' }
          ]
        }, { variant: { layout: 'rows' } }),
        inSection(b, [b.place('block.callout', { icon: 'users', heading: 'Be kind', headingLevel: 'h2', text: 'Assume good intent, stay on the subject and be patient with people who are new to git. The code of conduct applies everywhere the project talks.', actionLabel: 'Read the code of conduct', actionLink: { type: 'url', target: 'https://example.com/branchkit/code-of-conduct' } }, muted)], 'default')
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact the makers of {siteName}.' }, (b) => [
        b.place('contact.details', { eyebrow: 'Contact', heading: 'Write to the maintainers', headingLevel: 'h1', items: [
          { icon: 'mail', label: 'Maintainers', value: 'maintainers@branchkit.example', link: { type: 'email', target: 'maintainers@branchkit.example' } },
          { icon: 'shield-check', label: 'Security reports', value: 'security@branchkit.example', link: { type: 'email', target: 'security@branchkit.example' } }
        ], lead: 'Report a security problem to its own address, never in a public issue. Everything else private goes to the maintainers.', actionLabel: '', actionLink: NO_LINK }, { variant: { layout: 'directory' } }),
        contactForm(b, {
          heading: 'Send the maintainers a message',
          lead: 'Questions and bugs belong in Discussions and the issue tracker, where others can find the answer. Use this for anything that should stay private.',
          instead: 'maintainers@branchkit.example',
          topics: [['Using it at work', 'work'], ['Talks, articles or interviews', 'press']],
          message: 'What would you like to ask?'
        })
      ])
    ],
    collections: [
      {
        key: 'guides',
        settings: { name: 'Guides', singularName: 'Guide', route: '/guide/', kind: 'editorial', pages: { detail: true, archive: false }, fields: { requires: { type: 'string', label: 'Needs', default: '' }, command: { type: 'string', label: 'Command', default: '' }, output: { type: 'string', label: 'Output', default: '', multiline: true } }, taxonomies: { categories: { label: 'Topics', terms: { basics: { label: 'Basics' }, automation: { label: 'Automation' } } } } },
        entryLayout: 'guide',
        // Lists show the newest first, so the dates set the reading order: the two basics, then automation.
        entries: [
          { title: 'Protect branches from tidy', terms: { categories: ['basics'] }, publishedAt: '2026-03-13', draft: false, excerpt: 'Name the branches that must never be deleted, with patterns.', values: { requires: 'Version 0.3.0 or newer', command: `$ ${DRY_RUN.command}`, output: dryRunText().join('\n') }, body: ['Some branches should outlive every tidy: main, release branches, long-running work.', '## Name them', 'List them under `protect` in `.branchkit.toml`. Patterns with `*` match any ending.', '```toml\nprotect = ["main", "release/*"]\n```', '## Check it', 'Run `branchkit tidy --dry-run`. Nothing is deleted, and a protected branch is listed as kept.', 'Here `release/2.4` is merged, so tidy would take it, but it matches `release/*` and stays.'].join('\n\n') },
          { title: 'Read the status table', terms: { categories: ['basics'] }, publishedAt: '2026-03-12', draft: false, excerpt: 'What ahead, behind and state mean, and what to do with each.', values: { requires: 'Version 0.3.0 or newer', command: `$ ${STATUS.command}`, output: statusText(false).join('\n') }, body: ['`branchkit status` prints a one-line verdict, then one row for each branch other than main, newest first.', '## Ahead and behind', 'Ahead is how many commits the branch has that the main branch does not. Behind is the reverse.', 'A branch that is 0 ahead has nothing the main branch lacks: `fix/login-typo` and `chore/bump-deps` are merged, and `tidy` will delete them. `release/2.4` is merged too, but `protect` names it, so `tidy` keeps it.', '## State', 'Merged, protected, or while a branch is open, its checks: passing, pending or failing, as reported for its latest commit.', 'A branch that is ahead with failing checks, like `feat/csv-export`, needs work before it is merged. Tidy leaves it alone.'].join('\n\n') },
          { title: 'Run it in continuous integration', terms: { categories: ['automation'] }, publishedAt: '2026-03-11', draft: false, excerpt: 'Fail a build when branches go stale, using the exit code.', values: { requires: 'Version 0.3.0 or newer', command: '$ branchkit status --stale 30 --exit-code', output: staleText().join('\n') }, body: ['In a pipeline, use the exit code rather than the table.', '## What it does', 'Exits with code 1 when a branch has had no commit for more than 30 days, so the build fails and names it. With none, it exits with 0 and the build goes on.', '## Choose the days', 'Change `30` to suit how long your branches live. These flags are examples: use the options your own tool has.'].join('\n\n') }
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
          { title: 'v0.3.0: A branch graph and a dry run for tidy', publishedAt: '2026-03-10', draft: false, excerpt: 'A new graph command, and tidy can now preview what it would delete.', values: { version: 'v0.3.0', kind: 'Features' }, body: ['## Added', '- `branchkit graph` draws commits and branches in the terminal.', '- `branchkit tidy --dry-run` lists what would be deleted and changes nothing.', '- `branchkit status --stale <days>` marks branches with no recent commit, and `--exit-code` fails a pipeline when there are any.', '## Fixed', '- Branch names with a slash are matched correctly by `protect` patterns.'].join('\n') },
          { title: 'v0.2.0: Protected branches', publishedAt: '2026-02-17', draft: false, excerpt: 'Name branches that tidy must never delete.', values: { version: 'v0.2.0', kind: 'Features' }, body: ['## Added', '- `protect` in `.branchkit.toml` names branches, with patterns, that are never deleted.', '- `branchkit config` prints the settings in effect and the file they came from.', '## Changed', '- `status` sorts branches by the date of their last commit.'].join('\n') },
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
        ctaLink: pageLink('getting-started'),
        ctaStyle: 'secondary'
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
