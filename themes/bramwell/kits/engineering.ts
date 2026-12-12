/**
 * The Engineering kit: Stonebridge Engineering, a fictional machine shop and fabricator that sells to equipment
 * builders. A buyer comes to judge capability and fit and to ask for a quotation.
 *
 * Route plan
 * ----------
 * Route                    Owner                                    Linked from
 * /                        static page `home`                       header brand, footer
 * /capabilities/           collection `capabilities` (archive)      header, footer, Home rows, hero, every capability page
 * /capabilities/<slug>/    collection `capabilities` (4 entries)    the archive, Home rows (connected list)
 * /sectors/                static page `sectors`                    header, footer
 * /projects/               collection `projects` (archive)          header, footer, Home's selected project
 * /projects/<slug>/        collection `projects` (3 entries)        the archive
 * /resources/              collection `resources` (archive)         header, footer, Home's technical resources
 * /resources/<slug>/       collection `resources` (3 entries)       the archive, Home's technical resources (connected list)
 * /about/                  static page `about`                      header, footer
 * /request-a-quote/        static page `quote` (contact.form)       header action, footer, hero, banners, entry pages
 * /privacy/                static page `privacy`                    footer's policy links
 *
 * Every route is owned once: the three collections own their archive and their entries, and no static page shares one.
 * The header and footer menus are written out here (a collection's archive is linked by collectionLink), in the order a
 * buyer scans them; the quotation page is the header action and so is left out of the menu rows.
 *
 * The Resources records carry a "file" field: a link to the document. The entry layout and the archive row show their
 * download button only while it has a value. Two of the three records have a (placeholder) file address; the third has
 * none, so the "no file attached yet" state shows on its page and its row has no download link.
 *
 * Capability records have an optional "accreditation" field, left empty: nothing about accreditation shows until the
 * owner fills it in. No figures, tolerances, customers or certifications are stated anywhere.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} machines, fabricates, assembles and inspects parts for equipment builders, in metal and engineering plastics.';

const muted = { variant: { tone: 'muted' } };

/** The structured fields every collection below declares, as the entry layouts read them. */
const text = (label: string, extra: Record<string, unknown> = {}) => ({ type: 'string', label, default: '', ...extra });

/** A connected list: the placed section shows the entries a collection holds instead of its own sample items. */
function connect(b: ContentBuilder, id: string, collectionId: string, prop: string, fields: Record<string, string>, sort = 'publishedAt'): void {
  const node = b.nodes[id] as unknown as Record<string, unknown>;
  node.listSources = { [prop]: { query: { collectionId, sort: [{ field: sort, direction: 'asc' }] }, fields } };
}

// ---------------------------------------------------------------------------------------------------------------------
// The records. Descriptions of what is made and how it is run: no figures, customers, tolerances or certifications.
// ---------------------------------------------------------------------------------------------------------------------

const CAPABILITIES = [
  {
    title: 'CNC machining',
    slug: 'cnc-machining',
    icon: 'settings',
    date: '2026-03-02',
    image: 'cut-roller',
    instruction: 'Turn the outside to 30.',
    pictured: 'Roller, aluminum: 30 across, 40 long, bored 8.2 for its pin. Dimensions in millimeters.',
    excerpt: 'Milling and turning of aluminum, steel, stainless and engineering plastics, from one prototype to repeat orders.',
    processes: 'CNC milling, CNC turning, drilling and tapping, deburring',
    materials: 'Aluminum alloys, carbon and stainless steels, brass and copper, engineering plastics',
    suitedTo: 'Housings, brackets, shafts, manifold blocks, fixtures and tooling',
    body: [
      'Machining is where most jobs start here. Milling and turning run side by side on the shop floor, so a part that needs both is made in one place by people who can see the whole drawing.',
      '## What we machine',
      'Prototypes, short runs and repeat orders of prismatic and turned parts: housings, brackets, spacers, shafts, manifold blocks, fixtures and the tooling that other parts are made on. We work from a drawing with a model where there is one.',
      '## How a job is set up',
      'Before any metal is cut, the drawing is read by the person who will program it and the person who will inspect it. Anything that cannot be made as drawn, or can be made more simply without changing how the part works, comes back to you as a question before the quotation, not as a surprise on the bench.',
      '## Materials',
      'We cut aluminum alloys, carbon and stainless steels, brass, copper and engineering plastics. If the material is on your drawing and we do not stock it, we say so in the quotation and tell you what the lead time depends on.',
      '## What to send us',
      'A PDF drawing and a STEP model, the quantity you expect now and the pattern after that, the material and any finish, and when you need the first parts. The quotation request page lists the same things.'
    ].join('\n\n')
  },
  {
    title: 'Sheet-metal fabrication',
    slug: 'sheet-metal-fabrication',
    icon: 'layers',
    date: '2026-03-03',
    image: 'fold-bracket',
    instruction: 'Fold it to 42 inside.',
    pictured: 'Bracket, 2 mm mild steel: two folds, and an opening 42 wide for a roller 40 long.',
    excerpt: 'Laser cutting, bending and welding of sheet and plate into enclosures, frames, guards and brackets.',
    processes: 'Laser cutting, press-brake forming, welding, hardware insertion, deburring',
    materials: 'Mild and stainless steel, aluminum sheet and plate',
    suitedTo: 'Enclosures, machine guards, frames, covers and brackets',
    body: [
      'The fabrication bay turns flat sheet and plate into formed and welded parts: enclosures, machine guards, frames, covers and the brackets that hold them.',
      '## From flat pattern to formed part',
      'We cut from your flat pattern or build one from the drawing, form it on the press brake, and weld where the design asks for it. Hardware such as studs and nuts is fitted before the part leaves the bay, so it arrives ready to assemble.',
      '## Welded work',
      'Frames and fabricated assemblies are fixtured so the same part comes off the bench each time. We tell you in the quotation where distortion is a risk and how we plan to control it, rather than leaving that to the first batch.',
      '## Stainless and aluminum',
      'Stainless and aluminum parts are handled apart from carbon steel, with their own tooling and abrasives, so they do not pick up contamination in the bay.',
      '## Finishing',
      'Painting, powder coating and plating are arranged with finishing partners and listed as a separate line in the quotation, so you can see what the forming costs and what the finish costs.'
    ].join('\n\n')
  },
  {
    title: 'Assembly',
    slug: 'assembly',
    icon: 'package',
    date: '2026-03-04',
    image: 'fit-pin',
    instruction: 'Fit the pin. Leave 2 to move.',
    pictured: 'The 40 roller in the 42 opening, on an 8 mm pin. The difference is what lets it turn.',
    excerpt: 'Mechanical assembly and kitting of machined, fabricated and bought-in parts, with a functional check before they ship.',
    processes: 'Mechanical assembly, kitting, fastening and torque checks, labeling, packing',
    materials: 'Our own parts, plus components you supply or we purchase to your list',
    suitedTo: 'Sub-assemblies and kits for machine builders and service teams',
    body: [
      'Buying one assembly from one supplier is simpler than buying forty parts from six. We assemble what we make, with the bought-in parts that go with it.',
      '## What assembly covers',
      'Mechanical sub-assemblies, kits for service and maintenance, and packed sets of parts labeled for the line that will use them. Fasteners, bearings, seals and similar components are purchased to your list or supplied by you.',
      '## Checks before it ships',
      'Each assembly is built against a written work instruction agreed with you, with the fastener and fit checks that the drawing calls for recorded on a build sheet. If you need a functional test, we agree what it is and who supplies the test equipment before the first build.',
      '## Packing and labeling',
      'Kits are packed so the parts reach the line in the order they are used, with your part numbers and revision on the label. Packaging is agreed in the quotation.',
      '## Starting small',
      'Many assembly jobs begin with a pilot build. We use it to settle the work instruction and the packing, then repeat it without changing the process.'
    ].join('\n\n')
  },
  {
    title: 'Inspection and finishing',
    slug: 'inspection-and-finishing',
    icon: 'ruler',
    date: '2026-03-05',
    image: 'check-opening',
    instruction: 'Coat it. Then measure it again.',
    pictured: 'The bracket after powder coating. The opening has to finish at 42, give or take 0.2.',
    excerpt: 'Dimensional inspection against your drawing, a report you can file, and the finishing that goes with the part.',
    processes: 'Dimensional inspection, first-article reports, edge breaking, surface treatment arranged with finishing partners',
    materials: 'As the part: metals and engineering plastics',
    suitedTo: 'Parts that need a report with them, and first batches that need checking before a run',
    // No accreditation is stated: the capability's "accreditation" field is there for the owner to fill in.
    body: [
      'Inspection is part of making the part, not a step after it. The same people who read your drawing at quotation read it again at the inspection bench.',
      '## Measuring against your drawing',
      'Parts are measured against the drawing on the bench, with a coordinate measuring machine where the features call for it. We record what was measured and against which revision of the drawing.',
      '## First-article reports',
      'For a new part or a changed revision we can make a first-article report before the batch is released: the drawing features, what was measured and what was found. Tell us at quotation if you need one, and in which format.',
      '## Reports for repeat orders',
      'For a repeat order the report scope is whatever you agreed the first time unless you change it. If a measurement is out, you are told with the batch, not after it.',
      '## Finishing',
      'Deburring and edge breaking are done in the shop. Anodizing, plating, painting and coating are arranged with finishing partners; the finish is on the drawing and checked when the parts come back.'
    ].join('\n\n')
  }
];

const PROJECTS = [
  {
    title: 'A pump manifold, reworked for the machine rather than the drawing',
    slug: 'pump-manifold',
    date: '2026-04-06',
    image: 'precision-parts',
    sector: 'Test and measurement equipment',
    capabilitiesUsed: 'CNC machining, Inspection and finishing',
    scope: 'A prototype batch, then repeat orders',
    excerpt: 'A manifold block that needed several set-ups, redrawn with its maker so it could be machined in fewer and checked the same way every time.',
    body: [
      '## Context',
      'An instrument maker needed a fluid manifold block in aluminum. The drawing had come from the design team and had been quoted elsewhere as it stood. The first prototypes worked, but each one took several set-ups and the cost of repeat orders worried the customer.',
      '## The challenge',
      'The part had to keep the same ports, the same fittings and the same sealing faces so that the instrument it went into did not change. At the same time the customer wanted a supply they could plan around. Nothing on the drawing could be moved without a design review on their side.',
      '## Decisions',
      'We read the drawing with the customer\'s designer before cutting. Two decisions came out of that review.',
      'First, the faces that carried the seals stayed exactly as drawn, and we proposed changes only to the faces that did not seal: the way internal passages entered the block, and where the part was held while it was cut. Second, we agreed the inspection plan with the customer before the batch, so the same features were measured on every part and on every repeat order.',
      '## What the work produced',
      'A reworked drawing, issued by the customer as a new revision, that the part can be made from in fewer set-ups. An agreed inspection plan, so every batch ships with the same record and the records of one order line up with the next.',
      '## What we took from it',
      'Most of the improvement came from a conversation before quotation, not from the machine. We now ask for the designer on the first call when a drawing carries seals or sliding fits.'
    ].join('\n\n')
  },
  {
    title: 'Guarding and frames for a packaging line',
    slug: 'packaging-line-guarding',
    date: '2026-04-07',
    image: 'fabrication-bay',
    sector: 'Food and packaging equipment',
    capabilitiesUsed: 'Sheet-metal fabrication, Assembly',
    scope: 'A line of guards and frames, supplied as kits',
    excerpt: 'Stainless guards and frames for a packaging line, made as kits labeled by line section, so the line builder can fit them in order.',
    body: [
      '## Context',
      'A line builder was assembling a packaging line and needed guards, covers and frames in stainless steel. Their previous supplier delivered parts one at a time, in different batches, and the site team spent time matching them on installation.',
      '## The challenge',
      'The parts had to be cleanable, so the welds and edges mattered as much as the dimensions. They also had to arrive as sets, because the installers worked line section by line section and could not wait for a missing cover.',
      '## Decisions',
      'We agreed a numbering scheme with the customer so that every part was labeled with the line section it belonged to. Frames were welded in fixtures so that identical frames were interchangeable, and guards were cut and formed from the same flat patterns as the frames they covered.',
      'We also agreed that stainless parts would be handled apart from carbon steel throughout, and that welded areas would be finished smooth on the sides that faced the product.',
      '## What the work produced',
      'Parts packed by line section, labeled and ready to fit, so an installation team can work through the sections in order. Flat patterns and labels kept together, so when one guard changes revision, both change at once and the new part cannot be mixed with the old.',
      '## What we took from it',
      'Kitting by the order of use turned out to matter as much as the fabrication itself. We now offer it on every fabricated assembly.'
    ].join('\n\n')
  },
  {
    title: 'Service kits for a field team',
    slug: 'service-kits',
    date: '2026-04-08',
    image: 'shopfloor-team',
    sector: 'Industrial machinery',
    capabilitiesUsed: 'CNC machining, Assembly',
    scope: 'Repeat kits of machined spares and fasteners',
    excerpt: 'Machined spares, seals and fasteners packed into one kit per service visit, so an engineer opens a box and finds what the job needs.',
    body: [
      '## Context',
      'A machine builder sent engineers to service equipment at customer sites. Spares came from several suppliers and were picked and packed by hand before each visit. Visits were delayed when a part was missing or the wrong revision was packed.',
      '## The challenge',
      'The kits had to contain machined parts, purchased seals and standard fasteners, each at the right revision, and they had to be repeatable: the same kit for the same visit, every time. The customer did not want to hold more stock than they had to.',
      '## Decisions',
      'We agreed one kit definition for each type of service visit, with a bill of materials and a revision for each. The machined parts were made to the customer\'s drawings. The seals and fasteners were bought to the customer\'s list and held by us against a forecast the customer agreed.',
      'Each kit is packed in the order the engineer will use it, with part numbers and revisions on the labels and a copy of the bill of materials inside the lid.',
      '## What the work produced',
      'A kit for each kind of visit, built to a bill of materials. When a part changes revision the bill of materials changes with it, and old stock is kept apart from new.',
      '## What we took from it',
      'The kit definition, not the part list, is the thing we maintain. A customer who changes a revision tells us once, and every kit that uses the part follows.'
    ].join('\n\n')
  }
];

const RESOURCES = [
  {
    title: 'Drawing and file requirements',
    slug: 'drawing-and-file-requirements',
    date: '2026-05-04',
    format: 'PDF on request',
    specSummary: 'How to supply drawings, models and revisions so a quotation can start without a round of questions: the file types we work from, what the title block needs to say, and how to mark the features that matter most.',
    // No file yet: the owner attaches their own; until then the record offers the quotation request.
    file: NO_LINK,
    body: [
      'This note sets out what we need to quote and to make from your drawing. It is the same list we use ourselves when we check a drawing before we cut.',
      '## Files',
      'Send a PDF drawing and a STEP model where there is one. For sheet-metal parts, a DXF of the flat pattern helps if you have it; if not, we build one from the drawing and send it back for approval.',
      '## The title block',
      'The title block should give the part number, the revision, the material, the finish and the units. If a general tolerance applies, state it on the drawing.',
      '## Marking what matters',
      'Mark the features that are critical to how the part works, so we plan the inspection around them. If a feature is not critical, leaving it unmarked saves time and cost on both sides.',
      '## Revisions',
      'Tell us when a drawing changes. We quote and build against the revision you name, and the inspection record carries the same revision.'
    ].join('\n\n')
  },
  {
    title: 'Materials and finishes we work with',
    slug: 'materials-and-finishes',
    date: '2026-05-05',
    format: 'PDF on request',
    specSummary: 'The material families we machine and fabricate, the finishes we arrange with partners, and what to put on a drawing when you need one of them.',
    // No file yet: the owner attaches their own; until then the record offers the quotation request.
    file: NO_LINK,
    body: [
      'A list of the materials and finishes we run most often, and how to call them out so there is no doubt what you want.',
      '## Materials',
      'Aluminum alloys, carbon and stainless steels, brass, copper and engineering plastics. If the material you need is not on the list, ask: we will say whether we can source it and what the lead time depends on.',
      '## Finishes',
      'Deburring and edge breaking are done in the shop. Anodizing, plating, painting and powder coating are arranged with finishing partners and appear as their own line in the quotation.',
      '## Calling out a finish',
      'Name the finish and the specification you want it to meet on the drawing, and say which surfaces it applies to. Where a surface must stay bare, say so.'
    ].join('\n\n')
  },
  {
    title: 'Inspection report: what it contains',
    slug: 'inspection-report-contents',
    date: '2026-05-06',
    format: 'PDF on request',
    specSummary: 'What an inspection report from us records: the drawing and revision, the features measured, what was found, and who signed it off.',
    // No file: the record shows its "no file attached yet" state and offers the quotation request instead.
    file: NO_LINK,
    body: [
      'This note describes the report that can accompany a batch.',
      '## What the report records',
      'The drawing number and revision, the features measured and the method, what was found against the drawing, and the date and the person who signed it off.',
      '## First-article and repeat orders',
      'A first-article report covers every feature on the drawing. For repeat orders, the scope is what you agreed the first time unless you change it.',
      '## Asking for one',
      'Say in the quotation request which report you need and in what format. We will confirm it in the quotation.'
    ].join('\n\n')
  }
];

// ---------------------------------------------------------------------------------------------------------------------
// The kit.
// ---------------------------------------------------------------------------------------------------------------------

export const ENGINEERING_KIT: SiteKit = siteKit(
  {
    id: 'engineering',
    name: 'Engineering',
    description:
      'For contract engineering and manufacturing firms selling to other businesses: leads with a capability-led hero and a capabilities index, with capabilities, example projects and technical resources (with optional downloads) as collections, the sectors served, About and a quotation request form.',
    siteTypes: ['business'],
    variation: 'charcoal',
    tags: ['engineering', 'manufacturing', 'machine shop', 'cnc machining', 'fabrication', 'sheet metal', 'contract manufacturing', 'industrial', 'b2b'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Machined and fabricated parts for equipment builders: CNC machining, sheet-metal fabrication, assembly, and inspection.' }, (b) => {
        const rows = b.place('features.grid', {
          eyebrow: 'Capabilities',
          heading: 'Four capabilities under one roof',
          lead: 'A part can move from the saw to the inspection bench without leaving the site, which keeps the drawing, the revision and the person who knows it in one place.',
          // The manual items wait unused while the list is connected to the Capabilities collection below; they are
          // what the section shows if it is ever disconnected.
          items: CAPABILITIES.map((c) => ({ icon: c.icon, title: c.title, tag: c.processes, description: c.excerpt, linkLabel: '', link: collectionLink('capabilities') }))
        });
        // The title is the row's link; the processes are its small print.
        connect(b, rows, 'capabilities', 'items', { title: 'title', tag: 'field.processes', description: 'excerpt', link: 'entryLink' });

        const resources = b.place(
          'content.pages',
          {
            eyebrow: 'Technical resources',
            heading: 'Notes that make a drawing easier to quote',
            lead: 'What we need from a drawing package, the materials and finishes we run, and what an inspection report records.',
            items: RESOURCES.map((r) => ({ pageLink: collectionLink('resources'), title: r.title, description: r.specSummary, group: '', meta: r.format }))
          }
        );
        connect(b, resources, 'resources', 'items', { pageLink: 'entryLink', title: 'title', description: 'field.specSummary', meta: 'field.format' });

        return [
          b.place('hero.split', {
            eyebrow: 'Contract machining and fabrication',
            heading: 'Parts made to your drawings',
            lead: 'We machine, fabricate, assemble and inspect parts for equipment builders, in metal and engineering plastics.',
            primaryLabel: 'Request a quotation',
            primaryLink: pageLink('quote'),
            secondaryLabel: 'See our capabilities',
            secondaryLink: collectionLink('capabilities'),
            image: sampleImage('silver-impeller'),
            factsHeading: '',
            // Facts the owner can edit: what the shop runs, what it runs it in, and what a quotation starts from.
            facts: [
              { label: 'Processes', value: 'Milling, turning, laser cutting, welding' },
              { label: 'Materials', value: 'Aluminum, steels, engineering plastics' },
              { label: 'We quote from', value: 'A PDF drawing and the quantity' }
            ]
          }, { variant: { panel: 'ledger', layout: 'cover' }, overrides: { media: { base: { objectPosition: '100% 50%' } } } }),
          // The job on its way through the building, each stage with its picture: no other kit shows its process this way.
          b.place('content.steps-media', {
            eyebrow: 'How a job moves',
            heading: 'From drawing to shipped parts, in one building',
            lead: 'Four stages, in the order a job moves through the building.',
            steps: [
              { title: 'We read the drawing', description: 'The person who will program it and the person who will inspect it read it together, and send any questions back first. You get a quotation.', image: sampleImage('technical-drawings') },
              { title: 'We set up and make', description: 'Machining and fabrication run in the same building. A first part is checked against the drawing before the batch is released.', image: sampleImage('machine-shop') },
              { title: 'We assemble and finish', description: 'Assembly, deburring and, where the drawing asks, finishing arranged with partners. Parts are packed in the order they are used.', image: sampleImage('shopfloor-team') },
              { title: 'We inspect and ship', description: 'Measured against the drawing revision you named, with a report where you asked for one. Anything out of tolerance is reported with the batch.', image: sampleImage('inspection-bench') }
            ]
          }, { overrides: { layout: { base: { 'var:stepsShare': 4 }, tablet: { 'var:stepsShare': 6 } } } }),
          rows,
          b.place(
            'content.media',
            {
              eyebrow: 'An example project',
              heading: 'A pump manifold, reworked for the machine rather than the drawing',
              body: [
                'An instrument maker needed a fluid manifold block that was taking several set-ups to machine. We read the drawing with their designer, kept every sealing face as drawn, and changed only what did not seal.',
                'We proposed the change as a new revision for their designer to approve, so the part could be made in fewer set-ups, repeated, and shipped with the same inspection record every batch.'
              ],
              points: [{ text: 'Machined, inspected and finished in one building' }, { text: 'A prototype batch first, then repeat orders' }, { text: 'One inspection record, the same every batch' }],
              image: sampleImage('precision-parts'),
              actionLabel: '',
              linkLabel: 'See all projects',
              link: collectionLink('projects')
            },
            { variant: { layout: 'media-end', tone: 'muted' } }
          ),
          b.place(
            'logos.strip',
            {
              heading: 'Sectors we make parts for',
              logos: [
                { name: 'Industrial machinery', detail: 'Frames, guards, brackets and machined spares' },
                { name: 'Test and measurement equipment', detail: 'Manifolds, housings and fixture plates' },
                { name: 'Food and packaging equipment', detail: 'Stainless parts, guarding and change parts' }
              ]
            },
            muted
          ),
          resources,
          b.place(
            'cta.banner',
            {
              note: '',
              eyebrow: 'Request a quotation',
              heading: 'Tell us about the part',
              lead: 'Tell us the material, the quantity and when you need it. We reply by email, and you answer with the drawing.',
              primaryLabel: 'Request a quotation',
              primaryLink: pageLink('quote'),
              secondaryLabel: 'About the shop',
              secondaryLink: pageLink('about')
            },
            { variant: { tone: 'brand' } }
          )
        ];
      }),

      kitPage({ key: 'sectors', title: 'Sectors', route: '/sectors/', description: 'The kinds of equipment builder we make parts for, and what each usually sends us.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Sectors',
          heading: 'Who we make parts for',
          lead: 'We make parts for equipment builders. These three sectors send most of our work, and each brings a different kind of drawing.'
        }, { variant: { tone: 'default', layout: 'statement' } }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            {
              eyebrow: 'Industrial machinery',
              title: 'Parts that fit the first time',
              text: 'Machine builders need brackets, guards, shafts, housings and fixtures that go together without rework. We work from your drawing, flag anything that cannot be made as drawn, and quote and build against the revision you name.',
              image: sampleImage('machine-shop'),
              side: 'end',
              linkLabel: '',
              link: NO_LINK
            },
            {
              eyebrow: 'Test and measurement equipment',
              title: 'Smaller runs, with the report that goes with them',
              text: 'Instrument makers send housings, manifolds, mounting plates and enclosures in smaller runs with close attention to fit and finish. We machine and fabricate them, and issue the inspection record agreed at quotation.',
              image: sampleImage('inspection-bench'),
              side: 'start',
              linkLabel: '',
              link: NO_LINK
            },
            {
              eyebrow: 'Food and packaging equipment',
              title: 'Guards and frames you can clean',
              text: 'Line builders need guards, frames and covers in stainless steel and aluminum, with welds and edges finished so they can be cleaned. We fabricate and pack them as kits in the order the line is installed.',
              image: sampleImage('fabrication-bay'),
              side: 'end',
              linkLabel: '',
              link: NO_LINK
            }
          ]
        }),
        b.place(
          'data.table',
          {
            eyebrow: 'At a glance',
            heading: 'What each sector usually sends us',
            lead: 'A summary of the work, not a limit on it. If your parts are not described here, ask.',
            caption: '',
            rowHeaders: true,
            table: {
              columns: [
                { id: 'col_sector', label: 'Sector' },
                { id: 'col_parts', label: 'Typical parts' },
                { id: 'col_materials', label: 'Common materials' }
              ],
              rows: [
                {
                  id: 'row_machinery',
                  cells: {
                    col_sector: [{ text: 'Industrial machinery' }],
                    col_parts: [{ text: 'Brackets, shafts, housings, fixtures, guards' }],
                    col_materials: [{ text: 'Carbon and stainless steel, aluminum' }]
                  }
                },
                {
                  id: 'row_instruments',
                  cells: {
                    col_sector: [{ text: 'Test and measurement equipment' }],
                    col_parts: [{ text: 'Manifolds, enclosures, mounting plates' }],
                    col_materials: [{ text: 'Aluminum alloys, stainless steel, plastics' }]
                  }
                },
                {
                  id: 'row_packaging',
                  cells: {
                    col_sector: [{ text: 'Food and packaging equipment' }],
                    col_parts: [{ text: 'Guards, frames, covers, kits' }],
                    col_materials: [{ text: 'Stainless steel, aluminum' }]
                  }
                }
              ]
            }
          },
          muted
        ),
        b.place('cta.banner', { note: '', eyebrow: '', heading: 'Not sure which sector you fit?', lead: 'Describe the part and what it goes into. We will tell you whether we are the right shop for it.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { tone: 'brand' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The shop, the way we work with drawings and revisions, and the people who answer your quotation request.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Machine shop, fabrication bay, one roof', lead: '{siteName} makes parts to your drawings. The people who quote a job are the people who see it through.', image: sampleImage('machine-shop') }, { variant: { tone: 'field', layout: 'plate' } }),
        b.place(
          'content.media',
          {
            eyebrow: '',
            heading: 'Four working areas',
            body: [
              'The shop is organized around the path a part takes. Raw material comes in at one end and finished, inspected parts go out of the other.',
              'The areas below are what we run today. If your part needs something that is not on the list, ask us before you look elsewhere: we will say whether we can do it, partner for it or point you to someone who can.'
            ],
            points: [
              { text: 'Machining area: CNC milling and turning centers' },
              { text: 'Fabrication bay: laser cutting, press-brake forming and welding' },
              { text: 'Assembly bench: mechanical assembly, kitting and packing' },
              { text: 'Inspection bench: dimensional inspection and reports' }
            ],
            image: sampleImage('fabrication-bay')
          },
          { variant: { layout: 'media-end', ratio: 'three-two' } }
        ),
        b.place(
          'content.text',
          {
            eyebrow: 'How we work',
            heading: 'Drawings, revisions and straight answers',
            body: [
              '**We work from your drawing.** We quote and build against the revision you name, and the inspection record carries the same revision. If a drawing changes, tell us and we will confirm what changes in the quotation.',
              '**We say what we cannot do.** If a part is better made elsewhere, or by a process we do not run, we tell you at quotation rather than after the first batch.',
              '**We keep your drawings confidential.** Drawings and specifications are used only to prepare your quotation and make your parts. If you need an agreement signed first, say so in your request.'
            ]
          },
          muted
        ),
        b.place('team.grid', {
          eyebrow: 'People',
          heading: 'Who answers your request',
          lead: 'Quotation requests are read by the people who will run the job.',
          people: [
            { portrait: sampleImage('p-gareth-pryce', 'Portrait of Gareth Pryce'), name: 'Gareth Pryce', role: 'Production manager', specialism: 'Machining and scheduling', bio: 'Reads every drawing before it is quoted and decides how the job will run through the shop.', link: NO_LINK },
            { portrait: sampleImage('p-lena-fischer', 'Portrait of Lena Fischer'), name: 'Lena Fischer', role: 'Quality lead', specialism: 'Inspection and reports', bio: 'Agrees the inspection plan with you at quotation and signs off the report that goes with the batch.', link: NO_LINK }
          ]
        }, { variant: { layout: 'rows' } }),
        b.place('cta.banner', { note: '', eyebrow: '', heading: 'Have a part in mind?', lead: 'Send the drawing, the material and the quantity.', primaryLabel: 'Request a quotation', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { tone: 'brand' } })
      ]),

      kitPage({ key: 'quote', title: 'Request a quotation', route: '/request-a-quote/', description: 'Tell us the part, the material, the quantity and when you need it. We reply by email.', inMenu: false }, (b) => [
        // The shop works from drawings, so the page opens on one: a flanged hub in three views that agree with each other.
        b.image('quote-drawing', sampleImage('flanged-hub'), {
          name: 'Drawing',
          styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover', objectPosition: '55% 50%' }, tablet: { aspectRatio: '24/7' }, desktop: { aspectRatio: '24/7' } }
        }),
        b.place(
          'contact.form',
          {
            eyebrow: '',
            heading: 'Specify the part',
            headingLevel: 'h1',
            lead: 'Have the part’s material, the quantity and when you need it to hand. This form does not take files: send drawings with your reply to our first email.',
            stepsHeading: 'From request to quotation',
            steps: [
              { title: 'We reply by email', text: 'With any questions about the part, the material or the quantity.' },
              { title: 'You send the drawings', text: 'With your reply. Say if you need an agreement signed first.' },
              { title: 'A quotation in writing', text: 'For the part, the material, the quantity and the timescale you gave.' }
            ],
            contacts: [
              { icon: 'mail', label: 'Quotations', value: 'quotes@stonebridge.example', link: { type: 'email', target: 'quotes@stonebridge.example' } },
              { icon: 'phone', label: 'Phone', value: '+1 555 0100', link: { type: 'tel', target: '+15550100' } },
              { icon: 'file-text', label: 'Documents', value: 'Request a technical document', link: { ...pageLink('quote'), anchor: 'documents' } }
            ],
            // Not connected to any form service until the author connects it. No file upload: a drawing goes by email
            // once we have replied.
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send the request',
            fields: [
              {
                group: 'The part',
                label: 'Capability of interest',
                name: 'capability',
                type: 'select',
                required: true,
                placeholder: 'Choose one',
                options: [
                  { id: 'c1', label: 'CNC machining', value: 'cnc-machining' },
                  { id: 'c2', label: 'Sheet-metal fabrication', value: 'sheet-metal-fabrication' },
                  { id: 'c3', label: 'Assembly', value: 'assembly' },
                  { id: 'c4', label: 'Inspection and finishing', value: 'inspection-and-finishing' },
                  { id: 'c5', label: 'More than one, or not sure', value: 'not-sure' }
                ]
              },
              { label: 'Material', name: 'material', type: 'text', required: false, placeholder: '', hint: 'For example: aluminum, stainless steel, a plastic. Say if it is supplied by you.' },
              { label: 'Notes', name: 'notes', type: 'textarea', required: false, placeholder: '', hint: 'The part, what it goes into, finish, reports you need, anything that makes the job unusual.' },
              { group: 'How many, and when', label: 'Quantity or volume', name: 'quantity', type: 'text', required: false, placeholder: '', hint: 'For example: a prototype batch, then repeat orders each quarter.' },
              {
                label: 'Timescale',
                name: 'timescale',
                type: 'select',
                required: true,
                placeholder: 'Choose one',
                options: [
                  { id: 't1', label: 'As soon as possible', value: 'asap' },
                  { id: 't2', label: 'Within the next few weeks', value: 'weeks' },
                  { id: 't3', label: 'Within the next few months', value: 'months' },
                  { id: 't4', label: 'No fixed date yet', value: 'none' }
                ]
              },
              { group: 'Where the quotation goes', label: 'Company', name: 'company', type: 'text', required: true, placeholder: '' },
              { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'Optional.' }
            ],
            privacyNotice: ['Drawings and specifications you send us are treated as confidential and used only to prepare your quotation. If you need an agreement signed first, say so in the notes.'],
            whatNext: 'We reply by email.'
          },
          { variant: { layout: 'sheet' }, anchor: 'quotation' }),
        // A resource with no file attached asks for it here: a short form of its own, so asking for a document never
        // means describing a part.
        b.place(
          'contact.form',
          {
            eyebrow: 'Technical resources',
            heading: 'Request a document',
            lead: 'Name the document and we send the current revision by email.',
            contactsHeading: 'Or ask by email',
            contacts: [{ icon: 'mail', label: 'Documents', value: 'quotes@stonebridge.example', link: { type: 'email', target: 'quotes@stonebridge.example' } }],
            formName: 'document-request',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Request the document',
            successMessage: 'Thank you. We will send the document by email.',
            fields: [
              { label: 'Document', name: 'document', type: 'text', required: true, placeholder: '', hint: 'Its title, as on its page.' },
              { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { label: 'Company', name: 'company', type: 'text', required: false, placeholder: '', hint: 'Optional.' },
              { label: 'Enquiry', name: 'enquiry', type: 'hidden', value: 'Document request' }
            ],
            whatNext: 'We reply by email with the document attached.'
          },
          { anchor: 'documents', variant: { tone: 'muted' } }
        )
      ]),
      kitPage({ key: 'privacy', title: 'Privacy', route: '/privacy/', description: 'What {siteName} does with the details sent through its quote form.', inMenu: false }, (b) => [
        b.place('intro.page', { eyebrow: 'Privacy', heading: 'Privacy notice', lead: 'What this website does with the details you send us.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Your quote request',
          body: [
            'When you request a quote through this website, we receive the details you enter in the form. We use them to price the work, to reply to you and to ask what else we need to know.',
            'The form does not take files. Drawings you send by email afterwards stay with the people preparing your quote, and you can ask us to sign an agreement before you send them.',
            'To ask what we hold about you, or to have it removed, email us at the address at the foot of every page.'
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'capabilities',
        settings: {
          name: 'Capabilities',
          singularName: 'Capability',
          route: '/capabilities/',
          kind: 'structured',
          description: 'CNC machining, sheet-metal fabrication, assembly, and inspection and finishing.',
          fields: {
            instruction: text('The instruction', { description: 'What is being done in the picture, as it would be said on the shop floor. Set large under it.' }),
            pictured: text('What is in the picture', { multiline: true }),
            processes: text('Processes'),
            materials: text('Materials'),
            suitedTo: text('Suited to'),
            // Optional and left empty: nothing about accreditation shows until the owner fills it in.
            accreditation: text('Accreditation', { description: 'Optional. Only what the shop actually holds; shown on the capability page when filled in.' })
          },
          archiveSort: { field: 'publishedAt', direction: 'asc' },
          cardFields: ['processes']
        },
        entryLayout: 'engineering-capability-entry',
        archiveLayout: 'engineering-capability-archive',
        inMenu: false,
        entries: CAPABILITIES.map((c) => ({
          title: c.title,
          slug: c.slug,
          publishedAt: c.date,
          draft: false,
          excerpt: c.excerpt,
          featuredImage: sampleRef(c.image),
          values: { instruction: c.instruction, pictured: c.pictured, processes: c.processes, materials: c.materials, suitedTo: c.suitedTo },
          body: c.body
        }))
      },
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          route: '/projects/',
          kind: 'structured',
          description: 'Illustrative projects, each told as the situation, the problem, the decisions made and what the work produced.',
          fields: {
            sector: text('Sector'),
            capabilitiesUsed: text('Capabilities used'),
            scope: text('Scope')
          },
          archiveSort: { field: 'publishedAt', direction: 'asc' },
          cardFields: ['sector']
        },
        entryLayout: 'engineering-project-entry',
        archiveLayout: 'engineering-project-archive',
        inMenu: false,
        entries: PROJECTS.map((p) => ({
          title: p.title,
          slug: p.slug,
          publishedAt: p.date,
          draft: false,
          excerpt: p.excerpt,
          featuredImage: sampleRef(p.image),
          values: { sector: p.sector, capabilitiesUsed: p.capabilitiesUsed, scope: p.scope },
          body: p.body
        }))
      },
      {
        key: 'resources',
        settings: {
          name: 'Resources',
          singularName: 'Resource',
          route: '/resources/',
          kind: 'structured',
          description: 'Specifications and technical notes that make a drawing easier to quote.',
          fields: {
            format: text('Format'),
            specSummary: text('Specification summary', { multiline: true }),
            // The document itself. Empty: the entry page and the list row leave the download out.
            file: { type: 'link', label: 'File', description: 'Where the document is. Leave empty until there is one: the download button is left out while it is.', default: NO_LINK }
          },
          archiveSort: { field: 'publishedAt', direction: 'asc' },
          cardFields: ['format']
        },
        entryLayout: 'engineering-resource-entry',
        archiveLayout: 'engineering-resource-archive',
        inMenu: false,
        entries: RESOURCES.map((r) => ({
          title: r.title,
          slug: r.slug,
          publishedAt: r.date,
          draft: false,
          excerpt: r.specSummary,
          values: { format: r.format, specSummary: r.specSummary, file: r.file },
          body: r.body
        }))
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        arrangement: 'block',
        siteName: '{siteName}',
        ctaStyle: 'secondary',
        links: [
          { label: 'Capabilities', link: collectionLink('capabilities') },
          { label: 'Sectors', link: pageLink('sectors') },
          { label: 'Projects', link: collectionLink('projects') },
          { label: 'Resources', link: collectionLink('resources') },
          { label: 'About', link: pageLink('about') }
        ],
        ctaLabel: 'Request a quotation',
        ctaLink: pageLink('quote')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Machined and fabricated parts, made to your drawings.',
        linksHeading: 'What we make',
        links2Heading: 'The shop',
        links: [
          { label: 'Capabilities', link: collectionLink('capabilities'), column: '1' },
          { label: 'Sectors', link: pageLink('sectors'), column: '1' },
          { label: 'Projects', link: collectionLink('projects'), column: '1' },
          { label: 'Resources', link: collectionLink('resources'), column: '2' },
          { label: 'About', link: pageLink('about'), column: '2' },
          { label: 'Quotations', link: pageLink('quote'), column: '2' }
        ],
        contactHeading: 'Quotations',
        contact: [
          { term: 'Email', label: 'quotes@stonebridge.example', link: { type: 'email', target: 'quotes@stonebridge.example' } },
          { term: 'Phone', label: '+1 555 0100', link: { type: 'tel', target: '+15550100' } }
        ],
        copyright: '© {year} {siteName}.',
        legal: [{ label: 'Privacy', link: pageLink('privacy') }]
      })
    ]
  }
);
