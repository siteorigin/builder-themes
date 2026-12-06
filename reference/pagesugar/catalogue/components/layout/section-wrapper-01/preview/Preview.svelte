<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A section wrapper only makes sense on a page, and its content is a snippet that JSON
	 * fixtures cannot carry, so the preview builds each scene from real copy. The fixture's
	 * props go to the section the scene is about; its neighbours are fixed per scene.
	 */
	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');
	const subject = $derived(fixture.props);
	const withHeader = $derived(['default', 'rtl', 'anchor-target'].includes(fixture.id));

	const spacings = [
		{ value: 'none', note: '0 px at every width' },
		{ value: 'sm', note: '48, 64 and 80 px' },
		{ value: 'md', note: '64, 96 and 128 px' },
		{ value: 'lg', note: '80, 128 and 160 px' }
	];
	const widths = [
		{ value: 'prose', note: 'max-w-2xl, 672 px of content' },
		{ value: 'default', note: 'max-w-6xl, 1152 px of content' },
		{ value: 'wide', note: 'max-w-7xl, 1280 px of content' },
		{ value: 'full', note: 'the full width, no gutters: the content brings its own' }
	];
</script>

{#snippet intro(eyebrow: string, title: string, id: string, lede?: string)}
	<p class="eyebrow">{eyebrow}</p>
	<h2 class="title" {id}>{title}</h2>
	{#if lede}<p class="lede">{lede}</p>{/if}
{/snippet}

{#snippet facts(items: [string, string][])}
	<dl class="facts">
		{#each items as [term, detail] (term)}
			<div class="fact">
				<dt>{term}</dt>
				<dd>{detail}</dd>
			</div>
		{/each}
	</dl>
{/snippet}

{#snippet header(links: [string, string][])}
	<header class="bar">
		<div class="bar-inner">
			<span class="wordmark">Halcyon</span>
			<nav aria-label="Page sections">
				<ul class="bar-links">
					{#each links as [label, href] (href)}
						<li><a {href}>{label}</a></li>
					{/each}
				</ul>
			</nav>
		</div>
	</header>
{/snippet}

<div
	class="scene"
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
	style:--section-wrapper-header-offset={withHeader ? '64px' : undefined}
>
	{#if fixture.id === 'default'}
		{@render header([
			['Timelines', '#timelines'],
			['Plans', '#plans']
		])}
		<Subject id="timelines" spacing="sm" labelledby="{uid}-timelines">
			{@render intro(
				'Timelines',
				'Every date on the roadmap, and what it waits on',
				`${uid}-timelines`,
				'Drag a card onto the timeline and Halcyon draws its dependencies. Move a date and everything after it moves too, so the plan your team reads is the plan that ships.'
			)}
			{@render facts([
				['Boards', 'Unlimited on every plan'],
				['Guests', 'Up to ten on Team'],
				['History', '30 days on Starter']
			])}
		</Subject>
		<Subject {...subject} labelledby="{uid}-plans">
			<div class="band">
				<div>
					{@render intro(
						'Plans',
						'Starter is free for up to three people',
						`${uid}-plans`,
						'Team is $12 per seat per month and Business is $24. Switch plans whenever you like.'
					)}
				</div>
				<a class="button" href="/pricing">Compare plans</a>
			</div>
		</Subject>
	{:else if fixture.id === 'rtl'}
		{@render header([
			['الجداول الزمنية', '#timelines'],
			['الخطط', '#plans']
		])}
		<Subject id="timelines" spacing="sm" labelledby="{uid}-timelines">
			{@render intro(
				'الجداول الزمنية',
				'كل موعد في خارطة الطريق، وما ينتظره',
				`${uid}-timelines`,
				'اسحب بطاقة إلى الجدول الزمني فيرسم Halcyon ما تعتمد عليه. غيّر موعدًا فتتحرك معه كل المهام التي تليه، فتبقى الخطة التي يقرؤها فريقك هي الخطة التي تُنفَّذ.'
			)}
			{@render facts([
				['اللوحات', 'غير محدودة في كل الخطط'],
				['الضيوف', 'حتى عشرة في خطة Team'],
				['السجل', '30 يومًا في خطة Starter']
			])}
		</Subject>
		<Subject {...subject} labelledby="{uid}-plans">
			<div class="band">
				<div>
					{@render intro(
						'الخطط',
						'خطة Starter مجانية لثلاثة أشخاص',
						`${uid}-plans`,
						'خطة Team بسعر 12 دولارًا للمقعد شهريًا، وخطة Business بسعر 24 دولارًا. غيّر خطتك متى شئت.'
					)}
				</div>
				<a class="button" href="/pricing">قارن الخطط</a>
			</div>
		</Subject>
	{:else if fixture.id === 'tones'}
		<Subject {...subject} tone="default" labelledby="{uid}-boards">
			{@render intro(
				'Default',
				'Boards for every team',
				`${uid}-boards`,
				'The page tone. Halcyon boards hold cards, owners and dates, and every plan includes as many as you need.'
			)}
			{@render facts([
				['Views', 'Board and list'],
				['Boards', 'Unlimited'],
				['Docs', 'Shared on every board']
			])}
		</Subject>
		<Subject {...subject} tone="inverse" labelledby="{uid}-guests">
			{@render intro(
				'Inverse',
				'Guests without extra seats',
				`${uid}-guests`,
				'A dark band for the section that has to stop a scroll. Invite a contractor or a client to one board and they see only that board.'
			)}
			{@render facts([
				['Guests', 'Up to ten on Team'],
				['Access', 'One board each'],
				['Seats', 'Not charged for guests']
			])}
		</Subject>
		<Subject {...subject} tone="muted" labelledby="{uid}-timelines">
			{@render intro(
				'Muted',
				'Timelines with dependencies',
				`${uid}-timelines`,
				'One step off the page. Move a date and the cards that wait on it move with it.'
			)}
			{@render facts([
				['Plan', 'Team and Business'],
				['Scale', 'Weeks, months, quarters'],
				['Links', 'Finish to start']
			])}
		</Subject>
		<Subject {...subject} tone="accent" labelledby="{uid}-trial">
			<div class="band">
				<div>
					{@render intro(
						'Accent',
						'Try Team free for 14 days',
						`${uid}-trial`,
						'The brand band, filled with the accent token. No card needed; Starter stays free afterwards.'
					)}
				</div>
				<a class="button" href="/signup?plan=team">Start the trial</a>
			</div>
		</Subject>
	{:else if fixture.id === 'spacing'}
		{#each spacings as spacing, i (spacing.value)}
			<Subject
				{...subject}
				spacing={spacing.value}
				tone={i % 2 === 0 ? 'muted' : 'default'}
				labelledby="{uid}-spacing-{spacing.value}"
			>
				<p class="spec">
					<code class="spec-name" id="{uid}-spacing-{spacing.value}">spacing="{spacing.value}"</code
					>
					<span class="spec-note">{spacing.note}</span>
				</p>
			</Subject>
		{/each}
	{:else if fixture.id === 'widths'}
		{#each widths as width, i (width.value)}
			<Subject
				{...subject}
				width={width.value}
				spacing="sm"
				tone={i % 2 === 0 ? 'default' : 'muted'}
				labelledby="{uid}-width-{width.value}"
			>
				<p class={['spec spec--box', width.value === 'full' && 'spec--bleed']}>
					<code class="spec-name" id="{uid}-width-{width.value}">width="{width.value}"</code>
					<span class="spec-note">{width.note}</span>
				</p>
			</Subject>
		{/each}
	{:else if fixture.id === 'stacked'}
		<Subject {...subject} tone="default" labelledby="{uid}-boards">
			{@render intro(
				'Boards',
				'Cards, owners and dates in one place',
				`${uid}-boards`,
				'Every plan includes unlimited boards and shared docs.'
			)}
		</Subject>
		<Subject {...subject} tone="default" labelledby="{uid}-lists">
			{@render intro(
				'Lists',
				'The same cards as a list',
				`${uid}-lists`,
				'Same tone as the section above, so this one drops its top padding and the two read as one band.'
			)}
		</Subject>
		<Subject {...subject} tone="muted" labelledby="{uid}-audit">
			{@render intro(
				'Audit log',
				'Who changed what, and when',
				`${uid}-audit`,
				'Business keeps an audit log you can export as CSV.'
			)}
		</Subject>
		<Subject {...subject} tone="muted" labelledby="{uid}-sso">
			{@render intro(
				'Single sign-on',
				'SAML and SCIM on Business',
				`${uid}-sso`,
				'The second muted section: its padding collapses into the first, and the muted band runs on unbroken.'
			)}
		</Subject>
	{:else if fixture.id === 'anchor-target'}
		{@render header([
			['Boards', '#boards'],
			['Timelines', '#timelines'],
			['Guests', '#guests']
		])}
		<Subject id="boards" spacing="sm" labelledby="{uid}-boards">
			{@render intro(
				'Boards',
				'Cards, owners and dates in one place',
				`${uid}-boards`,
				'Each header link jumps to a section id. The header is 64 px tall and sticky, and the sections stop 64 px down, so the band and its heading land in view.'
			)}
		</Subject>
		<Subject id="timelines" spacing="sm" tone="inverse" labelledby="{uid}-timelines">
			{@render intro(
				'Timelines',
				'Every date, and what it waits on',
				`${uid}-timelines`,
				'Move a date and everything after it moves too.'
			)}
		</Subject>
		<Subject {...subject} labelledby="{uid}-guests">
			{@render intro(
				'Guests',
				'Invite a client to one board',
				`${uid}-guests`,
				'Team includes up to ten guests, and a guest sees only the board you share.'
			)}
		</Subject>
		<div class="runout" aria-hidden="true"></div>
	{:else if fixture.id === 'clinic'}
		<Subject id="hours" spacing="sm" labelledby="{uid}-hours">
			{@render intro(
				'Northside Dental',
				'Open six days, early and late',
				`${uid}-hours`,
				'Check-ups, hygiene and fillings at 14 Mill Lane. We see children from their first tooth, and appointments start at 7:30 on weekdays.'
			)}
			{@render facts([
				['Monday to Thursday', '7:30 am to 7:00 pm'],
				['Friday', '7:30 am to 4:00 pm'],
				['Saturday', '9:00 am to 1:00 pm']
			])}
		</Subject>
		<Subject {...subject} labelledby="{uid}-urgent">
			<div class="band">
				<div>
					{@render intro(
						'Same-day appointments',
						'Toothache? Call before 10 am',
						`${uid}-urgent`,
						'We keep four emergency slots open every weekday and see existing and new patients.'
					)}
				</div>
				<a class="button" href="tel:+442079460321">Call 020 7946 0321</a>
			</div>
		</Subject>
	{:else if fixture.id === 'long-content'}
		<Subject {...subject} labelledby="{uid}-long">
			{@render intro(
				'Importing from spreadsheets, trackers and other planning tools',
				'Bring three years of roadmaps, milestones, owners, dependencies and archived boards across from your old planning tool without retyping a single card',
				`${uid}-long`,
				'Export a CSV from your current tool, upload it on the import page and map its columns to Halcyon fields. Owners are matched by email address, dates keep their time zone, and anything Halcyon cannot place goes to a holding board for you to sort by hand. Send large exports to imports.halcyon-planning-workspace.example/uploads/csv-and-json-migrations-2026.'
			)}
		</Subject>
	{:else if fixture.id === 'empty'}
		<!-- An empty snippet: the band renders its padding and tone with nothing in it. -->
		<!-- eslint-disable-next-line svelte/no-useless-children-snippet -->
		<Subject {...subject}>{#snippet children()}{/snippet}</Subject>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/* Content spacing uses five values: 8, 16, 24, 32 and 48 px. */
	.scene {
		color: #18181b;
	}

	/* A plain sticky bar, the header an anchor jump has to clear. Shaped like the sections below it:
	   gutters on the bar, the 1152 px measure inside, so the wordmark sits on their edge. */
	.bar {
		position: sticky;
		inset-block-start: 0;
		z-index: 1;
		padding-inline: 16px;
		background: #ffffff;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.08);
	}
	.bar-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		max-width: 72rem;
		height: 64px;
		margin-inline: auto;
	}
	.wordmark {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	/* The last label's padding hangs past the content edge, so the text itself lines up with it. */
	.bar-links {
		display: flex;
		gap: 8px;
		margin: 0;
		margin-inline-end: -8px;
		padding: 0;
		list-style: none;
	}
	.bar-links a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: 8px;
		border-radius: 6px;
		font-size: 14px;
		font-weight: 500;
		color: #52525b;
		text-decoration: none;
		transition: color 120ms cubic-bezier(0.2, 0, 0, 1);
	}
	.bar-links a:hover {
		color: #18181b;
	}
	.bar-links a:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	.eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		text-wrap: balance;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--section-tone-muted);
	}
	.title {
		max-width: 40rem;
		margin: 8px 0 0;
		font-size: 30px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
		color: var(--section-tone-ink);
	}
	.lede {
		max-width: 32rem;
		margin: 16px 0 0;
		font-size: 16px;
		line-height: 1.6;
		text-wrap: pretty;
		overflow-wrap: anywhere;
		color: var(--section-tone-muted);
	}
	@media (min-width: 640px) {
		.bar {
			padding-inline: 24px;
		}
		.title {
			font-size: 36px;
			line-height: 1.15;
		}
		.lede {
			font-size: 18px;
			line-height: 1.5;
		}
	}
	@media (min-width: 1024px) {
		.bar {
			padding-inline: 32px;
		}
	}
	.scene[dir='rtl'] .eyebrow,
	.scene[dir='rtl'] .title,
	.scene[dir='rtl'] .wordmark {
		letter-spacing: 0;
	}
	/* Arabic has no case, so the label takes a size step instead of caps to keep its presence. */
	.scene[dir='rtl'] .eyebrow {
		font-size: 14px;
		text-transform: none;
	}

	/* Facts sit a group's distance below the introduction; space separates them, not a rule. */
	.facts {
		display: grid;
		gap: 24px;
		margin: 48px 0 0;
	}
	@media (min-width: 640px) {
		.facts {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 32px;
		}
	}
	.fact dt {
		font-size: 14px;
		line-height: 1.35;
		color: var(--section-tone-muted);
	}
	.fact dd {
		margin: 8px 0 0;
		font-size: 16px;
		line-height: 1.5;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--section-tone-ink);
	}

	/* A band holds its copy and one action below it, both on the section's left edge. */
	.band {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 32px;
	}
	.button {
		display: inline-flex;
		flex: none;
		align-items: center;
		height: 44px;
		padding-inline: 20px;
		border-radius: 8px;
		background: var(--section-tone-ink);
		font-size: 16px;
		font-weight: 500;
		color: var(--section-tone-surface);
		text-decoration: none;
		transition:
			background-color 120ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.button:hover {
		background: color-mix(in oklab, var(--section-tone-ink) 88%, var(--section-tone-surface));
	}
	.button:active {
		transform: scale(0.98);
	}
	.button:focus-visible {
		outline: 2px solid var(--section-tone-ink);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.button,
		.bar-links a {
			transition: none;
		}
		.button:active {
			transform: none;
		}
	}

	/* Spec rows for the spacing and width scenes. */
	.spec {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 8px 16px;
		margin: 0;
		font-size: 14px;
		line-height: 1.5;
	}
	.spec--box {
		padding: 16px;
		border-radius: 8px;
		box-shadow: inset 0 0 0 1px var(--section-tone-hairline);
	}
	/* Full hands over the whole width, so this strip brings its own gutters, as a catalogue section would. */
	.spec--bleed {
		padding-inline: 16px;
		border-radius: 0;
		box-shadow:
			inset 0 1px 0 var(--section-tone-hairline),
			inset 0 -1px 0 var(--section-tone-hairline);
	}
	@media (min-width: 640px) {
		.spec--bleed {
			padding-inline: 24px;
		}
	}
	@media (min-width: 1024px) {
		.spec--bleed {
			padding-inline: 32px;
		}
	}
	.spec-name {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-weight: 500;
		color: var(--section-tone-ink);
	}
	.spec-note {
		color: var(--section-tone-muted);
		font-variant-numeric: tabular-nums;
	}

	/* Room below the last section, so a jump to it can reach the top of the frame. */
	.runout {
		height: 100vh;
	}
</style>
